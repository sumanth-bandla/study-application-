import type { Subject, UserData } from '@/types'
import { SUBJECTS } from '@/data/subjects'

/** All subjects visible to the user: built-ins (with overrides) + custom. */
export function effectiveSubjects(data: UserData): Subject[] {
  const builtins = SUBJECTS.map((s) => {
    const ov = data.subjectOverrides[s.id]
    return {
      ...s,
      active: ov?.active ?? s.active,
      priority: ov?.priority ?? s.priority,
    }
  })
  return [...builtins, ...data.customSubjects]
}

/** Resolve one subject including activation override and imported units. */
export function effectiveSubject(data: UserData, id?: string | null): Subject | undefined {
  if (!id) return undefined
  const custom = data.customSubjects.find((s) => s.id === id)
  let subject: Subject | undefined = custom ?? SUBJECTS.find((s) => s.id === id)
  if (!subject) return undefined

  const ov = data.subjectOverrides[id]
  if (ov) {
    subject = { ...subject, active: ov.active ?? subject.active, priority: ov.priority ?? subject.priority }
  }
  const extraUnits = data.customUnits[id]
  if (extraUnits?.length) {
    subject = { ...subject, units: [...subject.units, ...extraUnits] }
  }
  return subject
}

export function subjectProgress(data: UserData, subject: Subject): { completed: number; total: number; pct: number } {
  let total = 0
  let completed = 0
  for (const u of subject.units) {
    for (const t of u.topics) {
      total++
      if (data.topicProgress[t.id]?.completed) completed++
    }
  }
  return { completed, total, pct: total ? Math.round((completed / total) * 100) : 0 }
}
