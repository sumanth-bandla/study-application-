import type { Subject, Topic } from '@/types'
import { buildAll, flattenTopics } from './build'
import { subjectsA } from './subjectsA'
import { subjectsB } from './subjectsB'
import { subjectsC } from './subjectsC'

export const SUBJECTS: Subject[] = buildAll([...subjectsA, ...subjectsB, ...subjectsC])

const subjectMap = new Map<string, Subject>(SUBJECTS.map((s) => [s.id, s]))

export function getSubject(id?: string | null): Subject | undefined {
  if (!id) return undefined
  return subjectMap.get(id)
}

export function getSubjectByCode(code: string): Subject | undefined {
  return SUBJECTS.find((s) => s.code.toLowerCase() === code.toLowerCase())
}

const topicIndex = new Map<string, { subject: Subject; topic: Topic; unitTitle: string }>()
for (const s of SUBJECTS) {
  for (const { unit, topic } of flattenTopics(s)) {
    topicIndex.set(topic.id, { subject: s, topic, unitTitle: unit.title })
  }
}

export function getTopic(topicId?: string | null) {
  if (!topicId) return undefined
  return topicIndex.get(topicId)
}

export function searchCurriculum(query: string, limit = 12) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const results: Array<{ subject: Subject; topic: Topic; unitTitle: string; score: number }> = []
  for (const s of SUBJECTS) {
    for (const { unit, topic } of flattenTopics(s)) {
      const hay = `${topic.title} ${topic.summary} ${topic.points.join(' ')}`.toLowerCase()
      let score = 0
      if (topic.title.toLowerCase().includes(q)) score += 10
      if (hay.includes(q)) score += 4
      for (const word of q.split(/\s+/).filter(Boolean)) {
        if (topic.title.toLowerCase().includes(word)) score += 3
        if (hay.includes(word)) score += 1
      }
      if (score > 0) results.push({ subject: s, topic, unitTitle: unit.title, score })
    }
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit)
}

export const ALL_TOPIC_COUNT = SUBJECTS.reduce(
  (n, s) => n + s.units.reduce((m, u) => m + u.topics.length, 0),
  0,
)

export { flattenTopics, countTopics } from './build'
