import type { Skill } from '@/types'
import { buildSkills, SKILL_CATEGORIES } from './roadmapCore'
import { roadmap1 } from './roadmap1'
import { roadmap2 } from './roadmap2'

export const SKILLS: Skill[] = buildSkills([...roadmap1, ...roadmap2])

const skillMap = new Map<string, Skill>(SKILLS.map((s) => [s.id, s]))

export function getSkill(id?: string | null): Skill | undefined {
  if (!id) return undefined
  return skillMap.get(id)
}

export { SKILL_CATEGORIES }

/** Skills whose prerequisites are all completed (or have none). */
export function unlockedSkills(
  progress: Record<string, { status: string }>,
): Set<string> {
  const done = new Set(
    Object.entries(progress)
      .filter(([, p]) => p.status === 'completed')
      .map(([id]) => id),
  )
  const unlocked = new Set<string>()
  for (const s of SKILLS) {
    if (s.prerequisites.every((p) => done.has(p))) unlocked.add(s.id)
  }
  return unlocked
}

/** Recommend next skills: in-progress first, then unlocked not-started, goal-aligned. */
export function recommendSkills(
  progress: Record<string, { status: string; progress: number }>,
  limit = 4,
): Skill[] {
  const unlocked = unlockedSkills(progress)
  const allDone = new Set(
    Object.entries(progress)
      .filter(([, p]) => p.status === 'completed')
      .map(([id]) => id),
  )
  const inProgress = SKILLS.filter((s) => progress[s.id]?.status === 'learning')
  const ready = SKILLS.filter(
    (s) =>
      unlocked.has(s.id) &&
      !allDone.has(s.id) &&
      progress[s.id]?.status !== 'learning',
  )
  const recommended = ready.filter((s) => s.recommended)
  const rest = ready.filter((s) => !s.recommended)
  return [...inProgress, ...recommended, ...rest].slice(0, limit)
}
