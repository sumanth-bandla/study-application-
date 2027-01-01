import { useRef, useState } from 'react'
import {
  User, Palette, Bell, BrainCircuit, Database, Download, Upload, RotateCcw,
  ShieldCheck, KeyRound, CheckCircle2, AlertTriangle, Server, Sparkles,
} from 'lucide-react'
import { useStore } from '@/store/StoreContext'
import { Card, CardHeader, Button, Input, Textarea, Select, Toggle, Field, ConfirmModal, Badge } from '@/components/ui'
import { downloadText, readFileAsText } from '@/lib/utils'
import { buildDemoData } from '@/lib/seed'

export default function Settings() {
  const { data, mutate, exportData, importData, resetWorkspace, replaceData, theme, toggleTheme } = useStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmSample, setConfirmSample] = useState(false)
  const [savedFlash, setSavedFlash] = useState('')
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [notifPerm, setNotifPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported')
  const [health, setHealth] = useState<string>('')

  const loadSampleData = () => {
    if (!data) return
    const demo = buildDemoData()
    // Keep the signed-in user's identity & preferences, replace activity data with the sample set.
    replaceData({ ...demo, profile: data.profile, settings: data.settings, createdAt: data.createdAt })
    setConfirmSample(false)
    flash('Sample workspace loaded into your account')
  }

  if (!data) return null
  const s = data.settings

  const flash = (msg: string) => { setSavedFlash(msg); window.setTimeout(() => setSavedFlash(''), 2200) }

  const updateProfile = (patch: Partial<typeof data.profile>) => mutate((d) => { Object.assign(d.profile, patch) })
  const updateSettings = (patch: Partial<typeof s>) => mutate((d) => { Object.assign(d.settings, patch) })
  const updateNotif = (patch: Partial<typeof s.notifications>) => mutate((d) => { Object.assign(d.settings.notifications, patch) })
  const updateAI = (patch: Partial<typeof s.ai>) => mutate((d) => { Object.assign(d.settings.ai, patch) })

  const onExport = () => downloadText(`studyos-backup-${new Date().toISOString().slice(0, 10)}.json`, exportData())

  const onImportFile = async (file?: File | null) => {
    if (!file) return
    const text = await readFileAsText(file)
    const res = importData(text)
    setImportMsg({ ok: res.ok, text: res.ok ? 'Data imported successfully.' : res.error ?? 'Import failed.' })
    if (fileRef.current) fileRef.current.value = ''
  }

  const requestNotif = async () => {
    if (typeof Notification === 'undefined') return
    const perm = await Notification.requestPermission()
    setNotifPerm(perm)
    if (perm === 'granted') new Notification('StudyOS notifications enabled 🔔', { body: 'You will get gentle study reminders while the app is open.' })
  }

  const checkBackend = async () => {
    setHealth('Checking…')
    try {
      const res = await fetch(`${s.ai.backendUrl.replace(/\/$/, '')}/health`)
      if (res.ok) setHealth('✅ Backend connected')
      else setHealth(`⚠️ Backend responded ${res.status}`)
    } catch {
      setHealth('❌ Backend not reachable — start it from /backend')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Settings</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Profile, study engine, AI provider, notifications and your data.</p>
        </div>
        {savedFlash && <Badge color="emerald" className="animate-scale-in"><CheckCircle2 className="h-3.5 w-3.5" /> {savedFlash}</Badge>}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* PROFILE */}
        <Card className="p-6">
          <CardHeader icon={User} title="Academic profile" subtitle="Used by the planner, AI teacher and reports" />
          <div className="grid gap-3.5 sm:grid-cols-2">
            <Field label="Full name"><Input value={data.profile.name} onChange={(e) => updateProfile({ name: e.target.value })} /></Field>
            <Field label="Email"><Input value={data.profile.email} onChange={(e) => updateProfile({ email: e.target.value })} /></Field>
            <Field label="College"><Input value={data.profile.college} onChange={(e) => updateProfile({ college: e.target.value })} /></Field>
            <Field label="Branch / year"><Input value={data.profile.branch} onChange={(e) => updateProfile({ branch: e.target.value })} /></Field>
            <Field label="Target role"><Input value={data.profile.targetRole} onChange={(e) => updateProfile({ targetRole: e.target.value })} /></Field>
            <Field label="Daily goal (hours)"><Input type="number" min={1} max={16} step={0.5} value={data.profile.dailyGoalHours} onChange={(e) => updateProfile({ dailyGoalHours: Number(e.target.value) })} /></Field>
            <Field label="Primary goal" className="sm:col-span-2"><Textarea value={data.profile.goal} onChange={(e) => updateProfile({ goal: e.target.value })} /></Field>
          </div>
        </Card>

        {/* STUDY ENGINE */}
        <Card className="p-6">
          <CardHeader icon={BrainCircuit} title="Study engine" subtitle="Goals, Pomodoro and spaced repetition" />
          <div className="space-y-4">
            <Field label={`Daily study goal: ${Math.round(s.dailyGoalMinutes / 60 * 10) / 10} hours (${s.dailyGoalMinutes} min)`}>
              <input type="range" min={60} max={600} step={15} value={s.dailyGoalMinutes}
                onChange={(e) => updateSettings({ dailyGoalMinutes: Number(e.target.value) })} className="w-full"
                style={{ ['--fill' as any]: `${((s.dailyGoalMinutes - 60) / 540) * 100}%` }} />
            </Field>
            <div className="grid grid-cols-4 gap-2">
              {([['Focus', 'pomodoroFocus'], ['Short', 'pomodoroShort'], ['Long', 'pomodoroLong'], ['Cycles', 'pomodoroCycles']] as const).map(([label, key]) => (
                <Field key={key} label={label}>
                  <Input type="number" min={1} value={s[key]} onChange={(e) => updateSettings({ [key]: Math.max(1, Number(e.target.value) || 1) } as any)} />
                </Field>
              ))}
            </div>
            <Field label="Spaced repetition intervals (days, comma separated)">
              <Input value={s.srsIntervals.join(', ')}
                onChange={(e) => updateSettings({ srsIntervals: e.target.value.split(',').map((x) => Number(x.trim())).filter((n) => n > 0) })} />
            </Field>
            <p className="rounded-xl bg-brand-500/[0.07] p-3 text-[11.5px] leading-5 text-slate-500 dark:text-slate-400">
              Defaults follow the proven 1 → 3 → 7 → 15 → 30 day memory schedule. Changes apply to newly created revision tasks.
            </p>
          </div>
        </Card>

        {/* APPEARANCE + NOTIFICATIONS */}
        <Card className="p-6">
          <CardHeader icon={Palette} title="Appearance & notifications" />
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 dark:border-white/10">
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">Theme</p>
                <p className="text-xs text-slate-500">{theme === 'dark' ? 'Dark mode — easy on the eyes' : 'Light mode — clean and bright'}</p>
              </div>
              <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5">
                <button onClick={() => theme === 'dark' && toggleTheme()} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${theme === 'light' ? 'bg-white shadow text-brand-700' : 'text-slate-400'}`}>Light</button>
                <button onClick={() => theme === 'light' && toggleTheme()} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${theme === 'dark' ? 'bg-brand-600 text-white shadow' : 'text-slate-400'}`}>Dark</button>
              </div>
            </div>

            <div className="space-y-2.5">
              <ToggleRow label="Enable reminders" desc="In-app notification center" checked={s.notifications.enabled} onChange={(v) => updateNotif({ enabled: v })} />
              <ToggleRow label="Session reminders" desc="Study blocks and timer nudges" checked={s.notifications.sessions} onChange={(v) => updateNotif({ sessions: v })} />
              <ToggleRow label="Revision reminders" desc="Daily spaced-repetition queue" checked={s.notifications.revision} onChange={(v) => updateNotif({ revision: v })} />
              <ToggleRow label="Exam reminders" desc="Upcoming exam countdowns" checked={s.notifications.exams} onChange={(v) => updateNotif({ exams: v })} />
              <ToggleRow label="Streak reminders" desc="Protect your daily streak" checked={s.notifications.streak} onChange={(v) => updateNotif({ streak: v })} />
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3.5 dark:border-white/10">
              <Bell className="h-5 w-5 text-brand-500" />
              <p className="flex-1 text-xs text-slate-500">Browser permission: <b>{notifPerm}</b></p>
              <Button size="sm" variant="secondary" onClick={requestNotif} disabled={notifPerm === 'granted'}>
                {notifPerm === 'granted' ? 'Enabled' : 'Enable browser'}
              </Button>
            </div>
          </div>
        </Card>

        {/* AI */}
        <Card className="p-6">
          <CardHeader icon={KeyRound} title="AI Teacher provider" subtitle="Keys stay in this browser and are never committed" />
          <div className="space-y-4">
            <Field label="Provider">
              <Select value={s.ai.provider} onChange={(e) => updateAI({ provider: e.target.value as any })}>
                <option value="offline">Offline curriculum tutor (default, free)</option>
                <option value="gemini">Google Gemini (API key)</option>
                <option value="openai">OpenAI / compatible (API key)</option>
                <option value="backend">FastAPI backend proxy (key on server)</option>
              </Select>
            </Field>
            {(s.ai.provider === 'gemini' || s.ai.provider === 'openai') && (
              <>
                <Field label="API key">
                  <Input type="password" value={s.ai.apiKey} onChange={(e) => updateAI({ apiKey: e.target.value })} placeholder="Paste your key (stored only in localStorage)" />
                </Field>
                <Field label="Model">
                  <Input value={s.ai.model} onChange={(e) => updateAI({ model: e.target.value })} placeholder={s.ai.provider === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini'} />
                </Field>
                <p className="flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-[11.5px] leading-5 text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  For a shared/public deployment, do not embed keys in frontend builds — use the FastAPI backend proxy instead.
                  Get a free Gemini key from Google AI Studio.
                </p>
              </>
            )}
            {s.ai.provider === 'backend' && (
              <Field label="Backend URL">
                <Input value={s.ai.backendUrl} onChange={(e) => updateAI({ backendUrl: e.target.value })} placeholder="http://127.0.0.1:8000" />
              </Field>
            )}
            {s.ai.provider === 'offline' && (
              <p className="flex items-start gap-2 rounded-xl bg-emerald-500/10 p-3 text-[11.5px] leading-5 text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                The offline tutor teaches from your 23-subject curriculum, generates lessons, flashcards and topic quizzes without any API.
              </p>
            )}
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" icon={Server} onClick={checkBackend}>Test backend connection</Button>
              {health && <span className="text-xs font-semibold text-slate-500">{health}</span>}
            </div>
          </div>
        </Card>

        {/* DATA */}
        <Card className="p-6 lg:col-span-2">
          <CardHeader icon={Database} title="Data management" subtitle="Your data is local-first. Export regular backups." />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Button variant="secondary" icon={Download} onClick={onExport}>Export JSON backup</Button>
            <Button variant="secondary" icon={Upload} onClick={() => fileRef.current?.click()}>Import backup</Button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => onImportFile(e.target.files?.[0])} />
            <Button variant="secondary" icon={Sparkles} onClick={() => setConfirmSample(true)}>Load sample data</Button>
            <Button variant="danger" icon={RotateCcw} onClick={() => setConfirmReset(true)}>Reset workspace</Button>
          </div>
          <p className="mt-3 text-[11.5px] leading-5 text-slate-400">
            “Load sample data” fills <b>this account’s own storage</b> with 35 days of demo activity (sessions, progress, quizzes, exams, projects) so every chart is populated — your login identity and settings are kept. Use Reset to return to an empty workspace.
          </p>
          {importMsg && <p className={`mt-3 text-sm font-semibold ${importMsg.ok ? 'text-emerald-600' : 'text-rose-600'}`}>{importMsg.text}</p>}
          <div className="mt-5 grid gap-3 rounded-2xl border border-slate-200 p-4 text-xs leading-6 text-slate-500 dark:border-white/10 dark:text-slate-400 sm:grid-cols-3">
            <p><b className="text-slate-700 dark:text-slate-200">Storage:</b> all progress, sessions and settings live in this browser’s localStorage. Clearing site data removes it — export backups.</p>
            <p><b className="text-slate-700 dark:text-slate-200">Multi-device:</b> run the FastAPI + PostgreSQL backend (see /backend and docker-compose.yml) for accounts and sync-ready APIs.</p>
            <p><b className="text-slate-700 dark:text-slate-200">Privacy:</b> code runs in your browser sandbox; AI calls go only to the provider you choose.</p>
          </div>
        </Card>
      </div>

      <ConfirmModal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => { resetWorkspace(); setConfirmReset(false) }}
        title="Reset this workspace?"
        body="This replaces all current progress, sessions, notes and settings with a fresh workspace (or the demo dataset for the demo account). Export a backup first if needed."
        confirmText="Yes, reset everything"
      />
      <ConfirmModal
        open={confirmSample}
        onClose={() => setConfirmSample(false)}
        onConfirm={loadSampleData}
        title="Load sample data into this account?"
        body="Your current activity (sessions, progress, quizzes, exams, notes) will be replaced by the 35-day sample dataset. Your name, email and settings stay unchanged. Export a backup first if you want to keep current data."
        confirmText="Load sample data"
        danger={false}
      />
    </div>
  )
}

function ToggleRow({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-3.5 dark:border-white/10">
      <div>
        <p className="text-sm font-bold text-slate-800 dark:text-white">{label}</p>
        <p className="text-[11px] text-slate-500">{desc}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  )
}
