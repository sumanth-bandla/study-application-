import type {
  Subject, Topic, Unit, TopicQuestion, TopicDiagram,
  SubjectResourceLink, ColorKey, SubjectCategory,
} from '@/types'

export type TopicLevel = 'beginner' | 'intermediate' | 'advanced'

export type RawTopic =
  | [title: string, summary: string, points: string[]]
  | {
      t: string
      s: string
      p: string[]
      ex?: string
      d?: TopicDiagram
      q?: TopicQuestion[]
      min?: number
      lvl?: TopicLevel
    }

export interface RawUnit {
  u: string
  topics: RawTopic[]
}

export interface RawSubject {
  code: string
  name: string
  category: SubjectCategory
  icon: string
  color: ColorKey
  priority?: 1 | 2 | 3
  credits?: number
  description: string
  why: string
  outcomes: string[]
  resources?: SubjectResourceLink[]
  units: RawUnit[]
}

function buildTopic(raw: RawTopic, code: string, ui: number, ti: number): Topic {
  const id = `${code.toLowerCase()}-u${ui + 1}-t${ti + 1}`
  if (Array.isArray(raw)) {
    return {
      id,
      title: raw[0],
      summary: raw[1],
      points: raw[2],
      minutes: 45,
      level: 'intermediate',
    }
  }
  return {
    id,
    title: raw.t,
    summary: raw.s,
    points: raw.p,
    example: raw.ex,
    diagram: raw.d,
    questions: raw.q,
    minutes: raw.min ?? 45,
    level: raw.lvl ?? 'intermediate',
  }
}

export function buildSubject(raw: RawSubject, index: number): Subject {
  const units: Unit[] = raw.units.map((u, ui) => ({
    id: `${raw.code.toLowerCase()}-u${ui + 1}`,
    title: u.u,
    topics: u.topics.map((t, ti) => buildTopic(t, raw.code, ui, ti)),
  }))
  return {
    id: `subj-${raw.code.toLowerCase()}`,
    code: raw.code,
    name: raw.name,
    category: raw.category,
    icon: raw.icon,
    color: raw.color,
    active: true,
    priority: raw.priority ?? (index < 4 ? 1 : 2),
    credits: raw.credits ?? 3,
    description: raw.description,
    whyImportant: raw.why,
    outcomes: raw.outcomes,
    resources: raw.resources ?? [],
    units,
  }
}

export function buildAll(raws: RawSubject[]): Subject[] {
  return raws.map((r, i) => buildSubject(r, i))
}

/** Count topics across a subject */
export function countTopics(s: Subject): number {
  return s.units.reduce((n, u) => n + u.topics.length, 0)
}

/** Flatten all topics with their unit reference */
export function flattenTopics(s: Subject): Array<{ unit: Unit; topic: Topic; unitIndex: number; topicIndex: number }> {
  const out: Array<{ unit: Unit; topic: Topic; unitIndex: number; topicIndex: number }> = []
  s.units.forEach((unit, ui) => {
    unit.topics.forEach((topic, ti) => out.push({ unit, topic, unitIndex: ui, topicIndex: ti }))
  })
  return out
}
