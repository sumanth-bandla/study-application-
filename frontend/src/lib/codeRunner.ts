import type { Challenge } from '@/types'

export interface CaseResult {
  name: string
  pass: boolean
  actual?: unknown
  expected?: unknown
  error?: string
}

export interface RunResult {
  ok: boolean
  output: string
  error?: string
  cases: CaseResult[]
  durationMs: number
  engine: 'worker' | 'pyodide' | 'alasql' | 'backend' | 'unavailable'
}

const EMPTY: RunResult = { ok: false, output: '', cases: [], durationMs: 0, engine: 'unavailable' }

// ---------------------------------------------------------------------------
// JavaScript — isolated Web Worker with a hard timeout.
// ---------------------------------------------------------------------------

function runJavaScript(code: string, challenge?: Challenge): Promise<RunResult> {
  const started = performance.now()
  return new Promise((resolve) => {
    const cases = challenge?.cases ?? []
    const caseLines = cases
      .map((c, i) => {
        const expected = JSON.stringify(c.expected)
        return `__runCase(${i}, ${JSON.stringify(c.call)}, () => (${c.call}), ${expected});`
      })
      .join('\n')

    const source = `
      const __logs = [];
      const __fmt = (v) => {
        if (typeof v === 'string') return v;
        try { return JSON.stringify(v); } catch { return String(v); }
      };
      self.console = {
        log: (...a) => __logs.push(a.map(__fmt).join(' ')),
        error: (...a) => __logs.push('[error] ' + a.map(__fmt).join(' ')),
        warn: (...a) => __logs.push('[warn] ' + a.map(__fmt).join(' ')),
      };
      const __results = [];
      function __runCase(i, name, fn, expected) {
        try {
          const actual = fn();
          let pass = false;
          try { pass = JSON.stringify(actual) === JSON.stringify(expected); } catch { pass = actual === expected; }
          __results.push({ name, pass, actual, expected });
        } catch (e) {
          __results.push({ name, pass: false, error: String(e && e.message || e) });
        }
      }
      try {
        ${code}
        ${caseLines}
        self.postMessage({ type: 'done', logs: __logs, results: __results });
      } catch (e) {
        self.postMessage({ type: 'fatal', error: String(e && e.message || e), logs: __logs, results: __results });
      }
    `
    const blob = new Blob([source], { type: 'application/javascript' })
    const url = URL.createObjectURL(blob)
    const worker = new Worker(url)
    let settled = false
    const finish = (r: RunResult) => {
      if (settled) return
      settled = true
      worker.terminate()
      URL.revokeObjectURL(url)
      resolve({ ...r, durationMs: Math.round(performance.now() - started), engine: 'worker' })
    }
    const timer = window.setTimeout(() => {
      finish({
        ...EMPTY,
        ok: false,
        error: 'Execution timed out after 5 seconds. Check for infinite loops.',
        output: '',
      })
    }, 5000)
    worker.onmessage = (e: MessageEvent) => {
      window.clearTimeout(timer)
      const msg = e.data
      const results: CaseResult[] = (msg.results ?? []).map((r: CaseResult) => ({
        name: r.name, pass: r.pass, actual: r.actual, expected: r.expected, error: r.error,
      }))
      const output = (msg.logs ?? []).join('\n')
      if (msg.type === 'fatal') {
        finish({ ok: false, output, error: msg.error, cases: results, durationMs: 0, engine: 'worker' })
      } else {
        const allPass = results.length > 0 && results.every((r) => r.pass)
        finish({
          ok: allPass,
          output: output || (results.length ? '' : 'Code ran successfully (no console output).'),
          cases: results,
          durationMs: 0,
          engine: 'worker',
        })
      }
    }
    worker.onerror = (e) => {
      window.clearTimeout(timer)
      finish({ ...EMPTY, error: e.message || 'Worker error', engine: 'worker' })
    }
  })
}

// ---------------------------------------------------------------------------
// Python — Pyodide (CPython compiled to WebAssembly), loaded from CDN on demand.
// ---------------------------------------------------------------------------

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInterface>
  }
}
interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>
  globals: { get: (name: string) => unknown }
}

let pyodidePromise: Promise<PyodideInterface> | null = null

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = src
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('Failed to load Pyodide from CDN'))
    document.head.appendChild(s)
  })
}

async function getPyodide(): Promise<PyodideInterface> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const version = '0.26.4'
      const indexURL = `https://cdn.jsdelivr.net/pyodide/v${version}/full/`
      if (!window.loadPyodide) await loadScript(`${indexURL}pyodide.js`)
      if (!window.loadPyodide) throw new Error('Pyodide loader unavailable')
      return window.loadPyodide({ indexURL })
    })()
  }
  return pyodidePromise
}

async function runPython(code: string, challenge?: Challenge): Promise<RunResult> {
  const started = performance.now()
  try {
    const py = await getPyodide()
    const cases = challenge?.cases ?? []
    const indented = code.split('\n').map((line) => `    ${line}`).join('\n')
    const wrapper = `
import json, sys, io, traceback
__logs = io.StringIO()
sys.stdout = __logs
__results = []
__tb = ""
try:
${indented}
    __cases = ${JSON.stringify(cases)}
    for __c in __cases:
        try:
            __actual = eval(__c["call"])
            __expected = __c["expected"]
            __ok = json.dumps(__actual, sort_keys=True, default=str) == json.dumps(__expected, sort_keys=True)
            __results.append({"name": __c["call"], "pass": __ok, "actual": str(__actual), "expected": __expected})
        except Exception as __e:
            __results.append({"name": __c["call"], "pass": False, "error": str(__e)})
except Exception:
    __tb = traceback.format_exc()
finally:
    sys.stdout = sys.__stdout__
__out = json.dumps({"results": __results, "logs": __logs.getvalue(), "error": __tb})
`
    await py.runPythonAsync(wrapper)
    const out = String(py.globals.get('__out') ?? '{}')
    const parsed = JSON.parse(out) as { results: CaseResult[]; logs: string; error: string }
    const casesResult = parsed.results ?? []
    const allPass = casesResult.length > 0 && casesResult.every((r) => r.pass)
    return {
      ok: allPass && !parsed.error,
      output: parsed.logs || '',
      error: parsed.error || undefined,
      cases: casesResult,
      durationMs: Math.round(performance.now() - started),
      engine: 'pyodide',
    }
  } catch (e) {
    return {
      ...EMPTY,
      engine: 'pyodide',
      error: `Python engine could not start (${(e as Error).message}). Check your internet connection for the one-time Pyodide download, or use the backend runner.`,
      durationMs: Math.round(performance.now() - started),
    }
  }
}

// ---------------------------------------------------------------------------
// SQL — AlaSQL in-memory engine.
// ---------------------------------------------------------------------------

async function runSQL(code: string, challenge?: Challenge): Promise<RunResult> {
  const started = performance.now()
  try {
    const alasqlModule = await import('alasql')
    const alasql = (alasqlModule.default ?? alasqlModule) as unknown as {
      (q: string, params?: unknown[]): unknown
      tables: Record<string, unknown>
    }
    // Fresh in-memory database per run.
    try {
      alasql('DROP DATABASE IF EXISTS studyos_lab')
    } catch { /* ignore */ }
    alasql('CREATE DATABASE studyos_lab')
    alasql('USE studyos_lab')
    const setup = challenge?.sqlSetup ?? ''
    for (const stmt of setup.split(';').map((s) => s.trim()).filter(Boolean)) {
      alasql(stmt)
    }
    const rows = alasql(code) as Array<Record<string, unknown>>
    const expected = challenge?.expectedRows ?? []
    const cases: CaseResult[] = []
    if (expected.length) {
      const normalize = (v: unknown) => {
        if (v == null) return v
        if (typeof v === 'number') return Math.round(v * 100) / 100
        if (typeof v === 'string' && !Number.isNaN(Number(v)) && v.trim() !== '') return Number(v)
        return v
      }
      const lengthPass = Array.isArray(rows) && rows.length === expected.length
      cases.push({
        name: `Result has ${expected.length} row(s)`,
        pass: lengthPass,
        actual: Array.isArray(rows) ? rows.length : 0,
        expected: expected.length,
      })
      expected.forEach((exp, i) => {
        const actualRow = Array.isArray(rows) ? rows[i] : undefined
        for (const [key, expVal] of Object.entries(exp)) {
          const actualVal = actualRow?.[key]
          const pass = normalize(actualVal) === normalize(expVal)
          cases.push({
            name: `Row ${i + 1} · ${key}`,
            pass,
            actual: actualVal,
            expected: expVal,
          })
        }
      })
    }
    const allPass = cases.length > 0 && cases.every((c) => c.pass)
    return {
      ok: allPass,
      output: Array.isArray(rows) ? JSON.stringify(rows, null, 2) : String(rows),
      cases,
      durationMs: Math.round(performance.now() - started),
      engine: 'alasql',
    }
  } catch (e) {
    return { ...EMPTY, engine: 'alasql', error: (e as Error).message }
  }
}

// ---------------------------------------------------------------------------
// Java — optional FastAPI sandbox runner.
// ---------------------------------------------------------------------------

async function runJava(code: string, backendUrl: string): Promise<RunResult> {
  const started = performance.now()
  try {
    const res = await fetch(`${backendUrl.replace(/\/$/, '')}/api/code/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: 'java', code }),
    })
    if (!res.ok) {
      const detail = await res.json().catch(() => ({}))
      return {
        ...EMPTY, engine: 'backend',
        error: detail?.detail || `Backend code runner returned ${res.status}. Start the FastAPI service with a JDK (see backend/README).`,
        durationMs: Math.round(performance.now() - started),
      }
    }
    const data = await res.json() as { stdout: string; stderr: string; status: string }
    const expected = undefined as string | undefined
    void expected
    return {
      ok: data.status === 'ok',
      output: data.stdout,
      error: data.stderr || undefined,
      cases: [],
      durationMs: Math.round(performance.now() - started),
      engine: 'backend',
    }
  } catch {
    return {
      ...EMPTY, engine: 'unavailable',
      error: 'Java execution needs the optional FastAPI runner. Start it from /backend (Docker Compose includes it) — your code never runs in the browser for Java.',
      durationMs: Math.round(performance.now() - started),
    }
  }
}

export async function runChallenge(
  challenge: Challenge,
  code: string,
  backendUrl = 'http://127.0.0.1:8000',
): Promise<RunResult> {
  switch (challenge.language) {
    case 'javascript':
    case 'dsa':
      return runJavaScript(code, challenge)
    case 'python':
      return runPython(code, challenge)
    case 'sql':
      return runSQL(code, challenge)
    case 'java':
      return runJava(code, backendUrl)
    default:
      return { ...EMPTY, error: 'Unsupported language' }
  }
}

/** Free-run code without challenge assertions (Playground). */
export async function runFreeCode(
  language: Challenge['language'],
  code: string,
  backendUrl?: string,
): Promise<RunResult> {
  const fake: Challenge = {
    id: 'free', title: 'Free run', language, difficulty: 'Easy', category: '',
    description: '', starterCode: '', solution: '', hints: [], tags: [], xp: 0,
  }
  return runChallenge(fake, code, backendUrl)
}
