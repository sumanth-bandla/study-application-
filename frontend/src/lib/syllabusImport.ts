import type { Unit, Topic } from '@/types'
import { uid } from '@/lib/utils'
// Vite bundles the PDF worker as an asset (no CDN dependency).
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

export type ImportKind = 'pdf' | 'docx' | 'pptx' | 'text' | 'unknown'

export function fileKind(name: string): ImportKind {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (ext === 'pdf') return 'pdf'
  if (ext === 'docx' || ext === 'doc') return 'docx'
  if (ext === 'pptx' || ext === 'ppt') return 'pptx'
  if (ext === 'txt' || ext === 'md') return 'text'
  return 'unknown'
}

export async function extractTextFromFile(file: File): Promise<string> {
  const kind = fileKind(file.name)
  if (kind === 'text') return file.text()

  if (kind === 'pdf') {
    const pdfjs = await import('pdfjs-dist')
    pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
    const buf = await file.arrayBuffer()
    const pdf = await pdfjs.getDocument({ data: buf }).promise
    const pages: string[] = []
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p)
      const content = await page.getTextContent()
      pages.push(content.items.map((it: any) => ('str' in it ? it.str : '')).join(' '))
    }
    return pages.join('\n')
  }

  if (kind === 'docx') {
    const mammoth = await import('mammoth')
    const buf = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer: buf })
    return result.value
  }

  if (kind === 'pptx') {
    const JSZip = (await import('jszip')).default
    const zip = await JSZip.loadAsync(await file.arrayBuffer())
    const slideFiles = Object.keys(zip.files)
      .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
      .sort((a, b) => {
        const na = Number(a.match(/slide(\d+)\.xml/)?.[1] ?? 0)
        const nb = Number(b.match(/slide(\d+)\.xml/)?.[1] ?? 0)
        return na - nb
      })
    const slides: string[] = []
    for (const name of slideFiles) {
      const xml = await zip.file(name)!.async('string')
      const doc = new DOMParser().parseFromString(xml, 'application/xml')
      const texts = Array.from(doc.getElementsByTagName('a:t')).map((t) => t.textContent ?? '')
      slides.push(texts.join(' '))
    }
    return slides.join('\n')
  }

  // Fallback: try plain text.
  return file.text().catch(() => '')
}

const UNIT_RE = /^\s*(?:unit|module|chapter)\s*([0-9ivxlcdm]+)?[\s:.\-–—)]*(.*)$/i
const NUMBERED_TOPIC_RE = /^\s*(?:\d+(?:\.\d+)*[.)]?\s+|[a-z][.)]\s+|[-•*]\s+)(.+)$/i

function cleanLine(line: string): string {
  return line.replace(/\s+/g, ' ').trim()
}

function looksLikeTopic(line: string): boolean {
  const l = cleanLine(line)
  if (l.length < 3 || l.length > 140) return false
  if (/^(unit|module|chapter)\b/i.test(l)) return false
  // Avoid long sentences (likely description paragraphs).
  const words = l.split(' ').length
  if (words > 16 && !NUMBERED_TOPIC_RE.test(l)) return false
  return true
}

function makeTopic(title: string, ui: number, ti: number): Topic {
  return {
    id: uid(`imp-u${ui}-t${ti}`),
    title: title.replace(/[.;:]+$/, '').trim(),
    summary: `Imported from your official syllabus document. Use the AI Teacher to generate a simple explanation, examples and practice questions.`,
    points: [
      'This topic was imported from your syllabus file.',
      'Open AI Teacher for a step-by-step lesson and flashcards.',
      'Mark it complete only after studying and self-testing.',
    ],
    minutes: 45,
    level: 'intermediate',
  }
}

/** Parse raw syllabus text into units/topics using common Indian university formats. */
export function parseSyllabusText(raw: string): Unit[] {
  const lines = raw.split(/\r?\n/).map(cleanLine).filter(Boolean)
  const units: Unit[] = []
  let current: Unit = { id: uid('imp-u'), title: 'Unit 1 · Imported Syllabus', topics: [] }
  let unitCount = 0

  const pushCurrent = () => {
    if (current.topics.length || /unit|module|chapter/i.test(current.title)) units.push(current)
  }

  for (const line of lines) {
    const unitMatch = line.match(UNIT_RE)
    if (unitMatch && line.length < 120) {
      pushCurrent()
      unitCount += 1
      const num = unitMatch[1] ? ` ${unitMatch[1]}` : ` ${unitCount}`
      const rest = unitMatch[2] ? ` · ${unitMatch[2].slice(0, 80)}` : ''
      current = { id: uid('imp-u'), title: `Unit${num}${rest}`, topics: [] }
      continue
    }
    const topicMatch = line.match(NUMBERED_TOPIC_RE)
    const candidate = topicMatch ? topicMatch[1] : line
    if (looksLikeTopic(candidate)) {
      // De-duplicate within unit.
      if (!current.topics.some((t) => t.title.toLowerCase() === candidate.toLowerCase())) {
        current.topics.push(makeTopic(candidate, units.length, current.topics.length))
      }
    }
    if (current.topics.length >= 60) break
  }
  pushCurrent()

  // If parsing produced almost nothing, create a single unit from short lines.
  const totalTopics = units.reduce((n, u) => n + u.topics.length, 0)
  if (totalTopics < 3) {
    const fallback: Unit = { id: uid('imp-u'), title: 'Imported Syllabus Topics', topics: [] }
    for (const line of lines) {
      if (looksLikeTopic(line) && fallback.topics.length < 80) {
        fallback.topics.push(makeTopic(line.replace(NUMBERED_TOPIC_RE, '$1'), 0, fallback.topics.length))
      }
    }
    if (fallback.topics.length) return [fallback]
  }
  return units.filter((u) => u.topics.length > 0)
}
