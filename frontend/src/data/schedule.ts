import type { ScheduleBlock } from '@/types'

// Default timetable templates. Every block is editable in the Planner.
export const DEFAULT_SCHEDULE: ScheduleBlock[] = [
  // ---------------- WEEKDAY (college day) ----------------
  { id: 'wd-1', dayType: 'weekday', start: '06:00', end: '06:30', title: 'Morning revision', kind: 'study', topic: 'Yesterday’s notes + flashcards', customizable: true },
  { id: 'wd-2', dayType: 'weekday', start: '06:30', end: '07:30', title: 'Technical learning', kind: 'study', topic: 'Roadmap skill / Python / DSA', customizable: true },
  { id: 'wd-3', dayType: 'weekday', start: '07:30', end: '09:30', title: 'Personal prep & travel', kind: 'commute', customizable: true },
  { id: 'wd-4', dayType: 'weekday', start: '09:30', end: '17:00', title: 'College', kind: 'class', customizable: true },
  { id: 'wd-5', dayType: 'weekday', start: '17:00', end: '18:00', title: 'Rest & personal time', kind: 'personal', customizable: true },
  { id: 'wd-6', dayType: 'weekday', start: '18:00', end: '19:00', title: 'University subject', kind: 'study', subjectId: 'subj-ml', topic: 'Active priority subject', customizable: true },
  { id: 'wd-7', dayType: 'weekday', start: '19:00', end: '19:30', title: 'Break', kind: 'break', customizable: true },
  { id: 'wd-8', dayType: 'weekday', start: '19:30', end: '20:30', title: 'Programming & practical lab', kind: 'study', subjectId: 'subj-dsa', topic: 'Coding challenge / SQL / ML practice', customizable: true },
  { id: 'wd-9', dayType: 'weekday', start: '20:30', end: '21:00', title: 'Dinner', kind: 'meal', customizable: true },
  { id: 'wd-10', dayType: 'weekday', start: '21:00', end: '21:30', title: 'MCQs, revision & daily assessment', kind: 'study', topic: 'Quiz + spaced revision', customizable: true },
  { id: 'wd-11', dayType: 'weekday', start: '21:30', end: '22:00', title: 'Progress review & tomorrow’s plan', kind: 'study', topic: 'Update planner and tasks', customizable: true },

  // ---------------- WEEKEND ----------------
  { id: 'we-1', dayType: 'weekend', start: '07:00', end: '07:30', title: 'Wake up & light revision', kind: 'study', customizable: true },
  { id: 'we-2', dayType: 'weekend', start: '07:30', end: '08:30', title: 'Exercise & breakfast', kind: 'exercise', customizable: true },
  { id: 'we-3', dayType: 'weekend', start: '09:00', end: '11:00', title: 'Deep work block 1 · University subject', kind: 'study', subjectId: 'subj-cn', customizable: true },
  { id: 'we-4', dayType: 'weekend', start: '11:00', end: '11:20', title: 'Break', kind: 'break', customizable: true },
  { id: 'we-5', dayType: 'weekend', start: '11:20', end: '13:00', title: 'Deep work block 2 · Coding / DSA', kind: 'study', subjectId: 'subj-dsa', customizable: true },
  { id: 'we-6', dayType: 'weekend', start: '13:00', end: '14:30', title: 'Lunch & rest', kind: 'meal', customizable: true },
  { id: 'we-7', dayType: 'weekend', start: '14:30', end: '16:30', title: 'Project / ML practice', kind: 'study', subjectId: 'subj-ml', customizable: true },
  { id: 'we-8', dayType: 'weekend', start: '16:30', end: '17:00', title: 'Break & walk', kind: 'break', customizable: true },
  { id: 'we-9', dayType: 'weekend', start: '17:00', end: '18:30', title: 'Revision + weekly test', kind: 'study', customizable: true },
  { id: 'we-10', dayType: 'weekend', start: '18:30', end: '21:00', title: 'Personal / family time', kind: 'personal', customizable: true },
  { id: 'we-11', dayType: 'weekend', start: '21:00', end: '21:45', title: 'Weekly review & next week plan', kind: 'study', customizable: true },

  // ---------------- HOLIDAY ----------------
  { id: 'ho-1', dayType: 'holiday', start: '07:00', end: '08:00', title: 'Morning routine + revision', kind: 'study', customizable: true },
  { id: 'ho-2', dayType: 'holiday', start: '08:00', end: '09:00', title: 'Breakfast & news', kind: 'meal', customizable: true },
  { id: 'ho-3', dayType: 'holiday', start: '09:00', end: '11:30', title: 'Exam-oriented study block A', kind: 'study', customizable: true },
  { id: 'ho-4', dayType: 'holiday', start: '11:30', end: '12:00', title: 'Break', kind: 'break', customizable: true },
  { id: 'ho-5', dayType: 'holiday', start: '12:00', end: '13:30', title: 'Coding lab block', kind: 'study', subjectId: 'subj-py', customizable: true },
  { id: 'ho-6', dayType: 'holiday', start: '13:30', end: '15:00', title: 'Lunch & nap', kind: 'meal', customizable: true },
  { id: 'ho-7', dayType: 'holiday', start: '15:00', end: '17:00', title: 'Exam-oriented study block B', kind: 'study', customizable: true },
  { id: 'ho-8', dayType: 'holiday', start: '17:00', end: '18:00', title: 'Exercise & refresh', kind: 'exercise', customizable: true },
  { id: 'ho-9', dayType: 'holiday', start: '18:00', end: '19:30', title: 'Project work', kind: 'study', customizable: true },
  { id: 'ho-10', dayType: 'holiday', start: '19:30', end: '21:00', title: 'Dinner & personal time', kind: 'personal', customizable: true },
  { id: 'ho-11', dayType: 'holiday', start: '21:00', end: '22:00', title: 'MCQs + revision + plan', kind: 'study', customizable: true },

  // ---------------- EXAM DAY ----------------
  { id: 'ex-1', dayType: 'exam', start: '06:00', end: '07:30', title: 'Light formula/definition revision', kind: 'study', customizable: true },
  { id: 'ex-2', dayType: 'exam', start: '07:30', end: '08:30', title: 'Breakfast & travel prep', kind: 'meal', customizable: true },
  { id: 'ex-3', dayType: 'exam', start: '09:30', end: '12:30', title: 'University examination', kind: 'exam', customizable: true },
  { id: 'ex-4', dayType: 'exam', start: '12:30', end: '14:00', title: 'Lunch & rest — no post-mortem', kind: 'meal', customizable: true },
  { id: 'ex-5', dayType: 'exam', start: '14:00', end: '16:00', title: 'Next exam subject revision', kind: 'study', customizable: true },
  { id: 'ex-6', dayType: 'exam', start: '16:00', end: '16:30', title: 'Break', kind: 'break', customizable: true },
  { id: 'ex-7', dayType: 'exam', start: '16:30', end: '18:30', title: 'Practice answers / diagrams', kind: 'study', customizable: true },
  { id: 'ex-8', dayType: 'exam', start: '18:30', end: '20:00', title: 'Dinner & walk', kind: 'personal', customizable: true },
  { id: 'ex-9', dayType: 'exam', start: '20:00', end: '21:30', title: 'Quick revision + sleep early', kind: 'study', customizable: true },
]

export const DAY_TYPE_LABELS: Record<string, string> = {
  weekday: 'Weekday',
  weekend: 'Weekend',
  holiday: 'Holiday',
  exam: 'Exam schedule',
}

export const BLOCK_KIND_STYLES: Record<string, { label: string; classes: string; dot: string }> = {
  study: { label: 'Study', classes: 'border-indigo-400/40 bg-indigo-500/10', dot: 'bg-indigo-500' },
  class: { label: 'College', classes: 'border-blue-400/40 bg-blue-500/10', dot: 'bg-blue-500' },
  break: { label: 'Break', classes: 'border-emerald-400/40 bg-emerald-500/10', dot: 'bg-emerald-500' },
  personal: { label: 'Personal', classes: 'border-slate-400/40 bg-slate-500/10', dot: 'bg-slate-400' },
  meal: { label: 'Meal', classes: 'border-amber-400/40 bg-amber-500/10', dot: 'bg-amber-500' },
  exercise: { label: 'Exercise', classes: 'border-rose-400/40 bg-rose-500/10', dot: 'bg-rose-500' },
  commute: { label: 'Travel', classes: 'border-cyan-400/40 bg-cyan-500/10', dot: 'bg-cyan-500' },
  exam: { label: 'Exam', classes: 'border-red-400/50 bg-red-500/15', dot: 'bg-red-500' },
}
