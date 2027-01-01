import type { RevisionTask, UserData } from '@/types'
import { uid, addDays, toISODate } from '@/lib/utils'
import { SUBJECTS, flattenTopics } from '@/data/subjects'

/** Create the staged first/second/third/final revision tasks for a topic. */
export function stagedTasksForTopic(
  topicId: string,
  subjectId: string | undefined,
  intervals: number[],
  createdAt = new Date().toISOString(),
): RevisionTask[] {
  const today = toISODate()
  return intervals.map((interval, i) => ({
    id: uid('rev'),
    title: `Revision ${i + 1} of topic`,
    subjectId,
    topicId,
    kind: 'topic' as const,
    stage: i + 1,
    due: addDays(today, interval),
    intervalDays: interval,
    repetitions: 0,
    ease: 2.5,
    status: 'pending' as const,
    createdAt,
  }))
}

/**
 * Apply an SM-2 style review rating (0..5) to a task and reschedule it.
 * Quality < 3 means the topic was forgotten -> restart short interval.
 */
export function applyReview(task: RevisionTask, quality: number): RevisionTask {
  let { intervalDays, repetitions, ease } = task
  if (quality < 3) {
    repetitions = 0
    intervalDays = 1
  } else {
    repetitions += 1
    if (repetitions === 1) intervalDays = 1
    else if (repetitions === 2) intervalDays = 3
    else intervalDays = Math.max(1, Math.round(intervalDays * ease))
    ease = Math.max(1.3, ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)))
  }
  return {
    ...task,
    status: 'done',
    completedAt: new Date().toISOString(),
    quality,
    intervalDays,
    repetitions,
    ease: Math.round(ease * 100) / 100,
  }
}

/** Mark a topic complete and ensure its revision schedule exists. Mutates draft. */
export function completeTopicWithSchedule(
  draft: UserData,
  topicId: string,
  subjectId: string | undefined,
  mastery: number,
) {
  const existing = draft.revisions.some((r) => r.topicId === topicId)
  draft.topicProgress[topicId] = {
    ...(draft.topicProgress[topicId] ?? { revised: 0 }),
    completed: true,
    completedAt: new Date().toISOString(),
    mastery,
  }
  if (!existing) {
    draft.revisions.push(...stagedTasksForTopic(topicId, subjectId, draft.settings.srsIntervals))
  }
}

/** Build a day-by-day exam revision plan from pending topics. */
export function buildExamPlan(
  data: UserData,
  examDate: string,
  subjectId?: string,
): Array<{ date: string; topicIds: string[]; label: string }> {
  const today = toISODate()
  const days = Math.max(1, Math.min(30, Math.round((new Date(examDate).getTime() - new Date(today + 'T00:00:00').getTime()) / 86_400_000)))
  // Collect incomplete topics for the subject (or all).
  const pool: Array<{ topicId: string; subjectId: string; title: string }> = []
  for (const s of SUBJECTS) {
    if (subjectId && s.id !== subjectId) continue
    for (const { topic } of flattenTopics(s)) {
      if (!data.topicProgress[topic.id]?.completed) {
        pool.push({ topicId: topic.id, subjectId: s.id, title: topic.title })
      }
    }
  }
  const perDay = Math.max(2, Math.ceil(pool.length / Math.max(1, days - 1)))
  const plan: Array<{ date: string; topicIds: string[]; label: string }> = []
  let idx = 0
  for (let d = 0; d < days; d++) {
    const date = addDays(today, d)
    if (d === days - 1) {
      plan.push({ date, topicIds: [], label: 'Final full revision + formula sheet + early sleep' })
      break
    }
    const slice = pool.slice(idx, idx + perDay)
    idx += perDay
    plan.push({
      date,
      topicIds: slice.map((x) => x.topicId),
      label: slice.length ? `Revise ${slice.length} topic${slice.length > 1 ? 's' : ''} + MCQs` : 'Practice previous questions',
    })
  }
  return plan
}
