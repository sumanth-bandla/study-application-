import type { UserData, StudySession, ISODate, DayType } from '@/types'
import { SUBJECTS, getSubject, getTopic, flattenTopics } from '@/data/subjects'
import { effectiveSubjects } from '@/lib/subjectUtils'
import { SKILLS } from '@/data/roadmap'
import {
  toISODate, addDays, parseISO, startOfWeek, formatDateShort, diffDays,
} from '@/lib/utils'

export const CODING_SUBJECT_IDS = new Set(['subj-dsa', 'subj-py', 'subj-java', 'subj-sql', 'subj-dbms'])

export function productiveSessions(data: UserData): StudySession[] {
  return data.sessions.filter((s) => s.productive && s.durationSec > 0)
}

export function sessionSubjectId(s: StudySession): string | undefined {
  if (s.subjectId) return s.subjectId
  if (s.topicId) return getTopic(s.topicId)?.subject.id
  return undefined
}

export function totalMinutes(data: UserData): number {
  return Math.round(productiveSessions(data).reduce((n, s) => n + s.durationSec / 60, 0))
}

export function minutesBetweenDates(data: UserData, from: ISODate, to: ISODate): number {
  return Math.round(
    productiveSessions(data)
      .filter((s) => s.date >= from && s.date <= to)
      .reduce((n, s) => n + s.durationSec / 60, 0),
  )
}

export function minutesOnDate(data: UserData, date: ISODate): number {
  return minutesBetweenDates(data, date, date)
}

export function todayMinutes(data: UserData): number {
  return minutesOnDate(data, toISODate())
}

// ---- Planner day type & planned minutes ------------------------------------

export function dayTypeFor(data: UserData, date: ISODate): DayType {
  const override = data.scheduleOverrides[date]
  if (override) return override
  if (data.exams.some((e) => e.date === date)) return 'exam'
  const dow = parseISO(date).getDay()
  return dow === 0 || dow === 6 ? 'weekend' : 'weekday'
}

export function plannedStudyMinutes(data: UserData, date: ISODate): number {
  const type = dayTypeFor(data, date)
  return data.schedule
    .filter((b) => b.dayType === type && b.kind === 'study')
    .reduce((sum, b) => {
      const [sh, sm] = b.start.split(':').map(Number)
      const [eh, em] = b.end.split(':').map(Number)
      let mins = eh * 60 + em - (sh * 60 + sm)
      if (mins < 0) mins += 1440
      return sum + mins
    }, 0)
}

// ---- Daily series -----------------------------------------------------------

export interface DayPoint {
  date: ISODate
  label: string
  minutes: number
  planned: number
  sessions: number
}

export function dailySeries(data: UserData, days = 30): DayPoint[] {
  const today = toISODate()
  const out: DayPoint[] = []
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today, -i)
    const daySessions = productiveSessions(data).filter((s) => s.date === date)
    out.push({
      date,
      label: formatDateShort(date),
      minutes: Math.round(daySessions.reduce((n, s) => n + s.durationSec / 60, 0)),
      planned: plannedStudyMinutes(data, date),
      sessions: daySessions.length,
    })
  }
  return out
}

export interface WeekPoint {
  key: ISODate
  label: string
  minutes: number
  planned: number
  sessions: number
}

export function weeklySeries(data: UserData, weeks = 8): WeekPoint[] {
  const out: WeekPoint[] = []
  const currentStart = toISODate(startOfWeek(new Date()))
  for (let w = weeks - 1; w >= 0; w--) {
    const start = addDays(currentStart, -w * 7)
    const end = addDays(start, 6)
    const sessions = productiveSessions(data).filter((s) => s.date >= start && s.date <= end)
    let planned = 0
    for (let d = 0; d < 7; d++) planned += plannedStudyMinutes(data, addDays(start, d))
    out.push({
      key: start,
      label: formatDateShort(start),
      minutes: Math.round(sessions.reduce((n, s) => n + s.durationSec / 60, 0)),
      planned,
      sessions: sessions.length,
    })
  }
  return out
}

// ---- Subject breakdown ------------------------------------------------------

export interface SubjectMinutes {
  subjectId: string
  name: string
  code: string
  color: string
  minutes: number
  sessions: number
}

export function subjectMinutes(data: UserData): SubjectMinutes[] {
  const map = new Map<string, { minutes: number; sessions: number }>()
  for (const s of productiveSessions(data)) {
    const id = sessionSubjectId(s)
    if (!id) continue
    const cur = map.get(id) ?? { minutes: 0, sessions: 0 }
    cur.minutes += s.durationSec / 60
    cur.sessions += 1
    map.set(id, cur)
  }
  const all = effectiveSubjects(data)
  return [...map.entries()]
    .map(([subjectId, v]) => {
      const subj = all.find((x) => x.id === subjectId) ?? getSubject(subjectId)
      return {
        subjectId,
        name: subj?.name ?? 'General',
        code: subj?.code ?? 'GEN',
        color: subj?.color ?? 'slate',
        minutes: Math.round(v.minutes),
        sessions: v.sessions,
      }
    })
    .sort((a, b) => b.minutes - a.minutes)
}

export function codingMinutes(data: UserData): number {
  return Math.round(
    productiveSessions(data)
      .filter((s) => s.challengeId || (s.subjectId && CODING_SUBJECT_IDS.has(s.subjectId)))
      .reduce((n, s) => n + s.durationSec / 60, 0),
  )
}

// ---- Streaks & activity days ------------------------------------------------

export function activityDays(data: UserData): Set<ISODate> {
  const days = new Set<ISODate>()
  for (const s of productiveSessions(data)) {
    if (s.durationSec >= 20 * 60) days.add(s.date)
  }
  for (const [tid, p] of Object.entries(data.topicProgress)) {
    if (p.completed && p.completedAt) days.add(toISODate(new Date(p.completedAt)))
    void tid
  }
  for (const a of data.quizAttempts) days.add(toISODate(new Date(a.endedAt)))
  return days
}

export interface StreakInfo {
  current: number
  longest: number
  activeDays: number
  activeThisWeek: number
}

export function streakInfo(data: UserData): StreakInfo {
  const days = activityDays(data)
  const today = toISODate()
  let current = 0
  let cursor = days.has(today) ? today : addDays(today, -1)
  while (days.has(cursor)) {
    current++
    cursor = addDays(cursor, -1)
  }
  const sorted = [...days].sort()
  let longest = 0
  let run = 0
  let prev: ISODate | null = null
  for (const d of sorted) {
    if (prev && diffDays(prev, d) === 1) run++
    else run = 1
    longest = Math.max(longest, run)
    prev = d
  }
  const weekStart = toISODate(startOfWeek(new Date()))
  let activeThisWeek = 0
  for (let i = 0; i < 7; i++) if (days.has(addDays(weekStart, i))) activeThisWeek++
  return { current, longest, activeDays: days.size, activeThisWeek }
}

// ---- Curriculum progress ----------------------------------------------------

export function curriculumStats(data: UserData) {
  let total = 0
  let completed = 0
  let mastered = 0
  const perSubject = effectiveSubjects(data).map((s) => {
    const topics = flattenTopics(s)
    let done = 0
    for (const { topic } of topics) {
      total++
      const p = data.topicProgress[topic.id]
      if (p?.completed) {
        done++
        completed++
        if ((p.mastery ?? 0) >= 4) mastered++
      }
    }
    return {
      subject: s,
      total: topics.length,
      completed: done,
      pct: topics.length ? Math.round((done / topics.length) * 100) : 0,
    }
  })
  return { total, completed, mastered, pending: total - completed, perSubject }
}

// ---- Skills -----------------------------------------------------------------

export function skillStats(data: UserData) {
  const entries = SKILLS.map((s) => ({ skill: s, p: data.skills[s.id] }))
  const completed = entries.filter((e) => e.p?.status === 'completed').length
  const learning = entries.filter((e) => e.p?.status === 'learning').length
  const avgProgress = Math.round(
    entries.reduce((n, e) => n + (e.p?.progress ?? 0), 0) / Math.max(1, SKILLS.length),
  )
  const assessed = entries.filter((e) => typeof e.p?.score === 'number')
  const avgScore = assessed.length
    ? Math.round(assessed.reduce((n, e) => n + (e.p?.score ?? 0), 0) / assessed.length)
    : 0
  return { total: SKILLS.length, completed, learning, avgProgress, avgScore }
}

// ---- Quizzes ----------------------------------------------------------------

export function quizStats(data: UserData) {
  const attempts = data.quizAttempts
  const totalQuestions = attempts.reduce((n, a) => n + a.total, 0)
  const correct = attempts.reduce((n, a) => n + a.correct, 0)
  const avg = attempts.length
    ? Math.round(attempts.reduce((n, a) => n + a.scorePct, 0) / attempts.length)
    : 0
  const weakTagMap = new Map<string, number>()
  for (const a of attempts) {
    for (const ans of a.answers) {
      if (!ans.correct) {
        // find question tag via attempt answers only stores qid; resolve from bank lazily
        weakTagMap.set(ans.qid, (weakTagMap.get(ans.qid) ?? 0) + 1)
      }
    }
  }
  return { attempts: attempts.length, totalQuestions, correct, avg, weakQuestionIds: [...weakTagMap.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id) }
}

// ---- Coding -----------------------------------------------------------------

export function codingStats(data: UserData) {
  const passed = new Set(data.submissions.filter((s) => s.status === 'passed').map((s) => s.challengeId))
  const attempted = new Set(data.submissions.map((s) => s.challengeId))
  const totalRuns = data.submissions.length
  const passedRuns = data.submissions.filter((s) => s.status === 'passed').length
  const accuracy = totalRuns ? Math.round((passedRuns / totalRuns) * 100) : 0
  const totalXp = data.submissions
    .filter((s) => s.status === 'passed')
    .reduce((n, s) => n + (s.durationMs ? 0 : 0), 0)
  return { solved: passed.size, attempted: attempted.size, totalRuns, accuracy, totalXp }
}

// ---- Revision / exams / assignments -----------------------------------------

export function revisionStats(data: UserData) {
  const today = toISODate()
  const pending = data.revisions.filter((r) => r.status === 'pending')
  return {
    dueToday: pending.filter((r) => r.due <= today).length,
    overdue: pending.filter((r) => r.due < today).length,
    pending: pending.length,
    done: data.revisions.filter((r) => r.status === 'done').length,
  }
}

export function upcomingExams(data: UserData, withinDays = 60) {
  const today = toISODate()
  return data.exams
    .filter((e) => diffDays(today, e.date) >= -1 && diffDays(today, e.date) <= withinDays)
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function assignmentStats(data: UserData) {
  const today = toISODate()
  return {
    total: data.assignments.length,
    done: data.assignments.filter((a) => a.status === 'done').length,
    dueSoon: data.assignments.filter((a) => a.status !== 'done' && diffDays(today, a.due) <= 3).length,
  }
}

// ---- Recommendations --------------------------------------------------------

export interface Recommendation {
  id: string
  tone: 'danger' | 'warn' | 'good' | 'info'
  title: string
  body: string
  to: string
  cta: string
}

export function recommendations(data: UserData): Recommendation[] {
  const recs: Recommendation[] = []
  const today = toISODate()
  const rev = revisionStats(data)
  const streak = streakInfo(data)
  const todayMin = todayMinutes(data)
  const goal = data.settings.dailyGoalMinutes

  if (rev.overdue > 0) {
    recs.push({
      id: 'rec-overdue-rev', tone: 'danger',
      title: `${rev.overdue} revision task${rev.overdue > 1 ? 's are' : ' is'} overdue`,
      body: 'Spaced repetition works only when reviews happen on time. Clear the oldest tasks first — even 15 minutes helps.',
      to: '/revision', cta: 'Open Revision Center',
    })
  } else if (rev.dueToday > 0) {
    recs.push({
      id: 'rec-due-rev', tone: 'warn',
      title: `${rev.dueToday} revision task${rev.dueToday > 1 ? 's' : ''} due today`,
      body: 'Finish today’s revision queue before learning new topics to strengthen memory.',
      to: '/revision', cta: 'Start revision',
    })
  }

  const nextExam = upcomingExams(data, 21)[0]
  if (nextExam) {
    const d = diffDays(today, nextExam.date)
    recs.push({
      id: 'rec-exam', tone: d <= 7 ? 'danger' : 'warn',
      title: `${nextExam.title} in ${d} day${d === 1 ? '' : 's'}`,
      body: d <= 7
        ? 'Switch to exam mode: daily revision, previous questions and timed mock tests. Avoid starting large new topics.'
        : 'Generate a revision plan and cover high-weight units first.',
      to: '/exams', cta: 'Open Exam Center',
    })
  }

  if (todayMin < Math.min(goal, 120) && new Date().getHours() >= 17) {
    recs.push({
      id: 'rec-today-goal', tone: 'info',
      title: `${Math.max(0, goal - todayMin)} min to today’s goal`,
      body: 'Start one 25-minute Pomodoro now. Small consistent sessions beat occasional marathons.',
      to: '/timer', cta: 'Start timer',
    })
  }

  const coding = codingStats(data)
  const weekCoding = productiveSessions(data)
    .filter((s) => s.date >= addDays(today, -7) && (s.challengeId || (s.subjectId && CODING_SUBJECT_IDS.has(s.subjectId))))
    .reduce((n, s) => n + s.durationSec / 60, 0)
  if (weekCoding < 60) {
    recs.push({
      id: 'rec-coding', tone: 'info',
      title: 'Keep coding daily',
      body: `You have ${coding.solved} solved challenge${coding.solved === 1 ? '' : 's'}. One challenge a day builds pattern recognition fast.`,
      to: '/practice', cta: 'Open Coding Lab',
    })
  }

  const cs = curriculumStats(data)
  const neglected = cs.perSubject
    .filter((p) => p.pct < 15)
    .slice(0, 2)
  if (neglected.length && recs.length < 6) {
    const names = neglected.map((n) => n.subject.code).join(' & ')
    recs.push({
      id: 'rec-neglect', tone: 'warn',
      title: `${names} need attention`,
      body: 'These subjects have very few completed topics. Schedule two 45-minute sessions this week.',
      to: '/subjects', cta: 'View subjects',
    })
  }

  const inProgressSkills = SKILLS.filter((s) => data.skills[s.id]?.status === 'learning')
    .sort((a, b) => (data.skills[a.id]?.progress ?? 0) - (data.skills[b.id]?.progress ?? 0))
  if (inProgressSkills[0] && recs.length < 6) {
    const sk = inProgressSkills[0]
    recs.push({
      id: 'rec-skill', tone: 'info',
      title: `Continue: ${sk.name}`,
      body: `You are at ${data.skills[sk.id]?.progress ?? 0}%. Complete the next lesson and one exercise to keep momentum.`,
      to: '/roadmap', cta: 'Open roadmap',
    })
  }

  if (streak.current >= 3) {
    recs.push({
      id: 'rec-streak', tone: 'good',
      title: `${streak.current}-day streak 🔥`,
      body: 'Consistency is your biggest advantage. Protect the streak with at least one focused session today.',
      to: '/dashboard', cta: 'View dashboard',
    })
  }

  const asg = assignmentStats(data)
  if (asg.dueSoon > 0) {
    recs.push({
      id: 'rec-assignment', tone: 'warn',
      title: `${asg.dueSoon} assignment${asg.dueSoon > 1 ? 's' : ''} due within 3 days`,
      body: 'Block time in the planner and break the assignment into smaller tasks.',
      to: '/planner', cta: 'Open planner',
    })
  }

  return recs.slice(0, 6)
}

// ---- Subject detail helpers -------------------------------------------------

export function subjectTimeSeries(data: UserData, subjectId: string, days = 30): DayPoint[] {
  const daily = dailySeries(data, days)
  return daily.map((d) => {
    const mins = productiveSessions(data)
      .filter((s) => s.date === d.date && sessionSubjectId(s) === subjectId)
      .reduce((n, s) => n + s.durationSec / 60, 0)
    return { ...d, minutes: Math.round(mins) }
  })
}

export { SUBJECTS }
