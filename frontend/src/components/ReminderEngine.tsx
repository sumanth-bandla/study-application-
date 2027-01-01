import { useEffect, useRef } from 'react'
import { useStore } from '@/store/StoreContext'
import { revisionStats, upcomingExams, streakInfo, todayMinutes } from '@/lib/analytics'
import { toISODate, addDays, diffDays } from '@/lib/utils'
import type { AppNotification } from '@/types'

/**
 * In-app reminder engine. Creates at most one notification per logical key per
 * day/exam, so it never spams. Also forwards to browser notifications when
 * the user has granted permission.
 */
export function ReminderEngine() {
  const { data, mutate } = useStore()
  const running = useRef(false)

  useEffect(() => {
    if (!data) return
    const settings = data.settings.notifications
    if (!settings.enabled) return

    const evaluate = () => {
      if (running.current) return
      running.current = true
      try {
        const today = toISODate()
        const keys = new Set(data.sentReminderKeys)
        const fresh: AppNotification[] = []
        const newKeys: string[] = []

        const push = (key: string, n: Omit<AppNotification, 'id' | 'at' | 'read'>) => {
          if (keys.has(key)) return
          keys.add(key)
          newKeys.push(key)
          fresh.push({ ...n, id: `ntf_${key}`, at: new Date().toISOString(), read: false })
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try { new Notification(n.title, { body: n.body }) } catch { /* ignore */ }
          }
        }

        if (settings.revision) {
          const rev = revisionStats(data)
          if (rev.overdue > 0) {
            push(`rev-overdue-${today}`, {
              type: 'revision',
              title: `${rev.overdue} overdue revision${rev.overdue > 1 ? 's' : ''}`,
              body: 'Open Revision Center and clear the oldest tasks first — even 15 minutes helps memory.',
            })
          } else if (rev.dueToday > 0) {
            push(`rev-due-${today}`, {
              type: 'revision',
              title: `${rev.dueToday} revision task${rev.dueToday > 1 ? 's' : ''} due today`,
              body: 'Spaced repetition keeps topics in long-term memory. Start your daily revision queue.',
            })
          }
        }

        if (settings.exams) {
          const exam = upcomingExams(data, 10)[0]
          if (exam) {
            const d = diffDays(today, exam.date)
            if (d >= 0 && d <= 7) {
              push(`exam-${exam.id}`, {
                type: 'exam',
                title: `${exam.title} in ${d} day${d === 1 ? '' : 's'}`,
                body: d <= 3 ? 'Final revision mode: formulas, diagrams and previous questions today.' : 'Review your generated exam plan and finish pending topics.',
              })
            }
          }
        }

        if (settings.streak) {
          const streak = streakInfo(data).current
          const mins = todayMinutes(data)
          const hour = new Date().getHours()
          if (streak >= 2 && mins < 20 && hour >= 20) {
            push(`streak-risk-${today}`, {
              type: 'streak',
              title: `Protect your ${streak}-day streak 🔥`,
              body: 'One 25-minute Pomodoro is enough to keep the streak alive today.',
            })
          }
        }

        if (newKeys.length) {
          mutate((d) => {
            d.notifications.unshift(...fresh)
            d.sentReminderKeys.push(...newKeys)
            if (d.notifications.length > 80) d.notifications.length = 80
          })
        }
      } finally {
        running.current = false
      }
    }

    const initial = window.setTimeout(evaluate, 4000)
    const interval = window.setInterval(evaluate, 5 * 60 * 1000)
    return () => { window.clearTimeout(initial); window.clearInterval(interval) }
  }, [data, mutate])

  // Keep addDays referenced for future date-window extensions.
  void addDays
  return null
}
