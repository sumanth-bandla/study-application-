import type { Skill, SkillLevel, SkillResource, ColorKey } from '@/types'

export interface RawSkill {
  id: string
  n: string
  cat: string
  lvl: SkillLevel
  icon: string
  color: ColorKey
  tag: string
  what: string
  why: string
  pre?: string[]
  steps: string[]
  res?: SkillResource[]
  ex?: string[]
  proj?: string[]
  rec?: boolean
}

export function buildSkills(raw: RawSkill[]): Skill[] {
  return raw.map((r) => ({
    id: r.id,
    name: r.n,
    category: r.cat,
    level: r.lvl,
    icon: r.icon,
    color: r.color,
    tagline: r.tag,
    what: r.what,
    why: r.why,
    prerequisites: r.pre ?? [],
    firstSteps: r.steps,
    resources: r.res ?? [],
    exercises: r.ex ?? [
      `Explain ${r.n} in your own words with one real example.`,
      `Complete one small ${r.n} exercise and commit it to GitHub.`,
      `Teach what you learned to an imaginary beginner in 5 minutes.`,
    ],
    miniProjects: r.proj ?? [`Mini ${r.n} practice task (see Coding Lab).`],
    recommended: r.rec,
  }))
}

export const SKILL_CATEGORIES = [
  'Programming',
  'Data Science',
  'Machine Learning',
  'Deep Learning & AI',
  'Database & Backend',
  'Developer Tools',
] as const
