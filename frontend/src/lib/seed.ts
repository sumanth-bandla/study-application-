import type {
  UserData, Settings, Profile, StudySession, TopicProgress,
  QuizAttempt, RevisionTask, Assignment, Note, AppNotification,
  Submission, ISODate, DateTime,
} from '@/types'
import { DEFAULT_SCHEDULE } from '@/data/schedule'
import { DEFAULT_RESOURCES } from '@/data/resources'
import { CAREER_ITEMS } from '@/data/career'
import { SUBJECTS, flattenTopics } from '@/data/subjects'
import { SKILLS } from '@/data/roadmap'
import { CHALLENGES } from '@/data/challenges'
import { QUESTION_BANK } from '@/data/questions'
import { uid, toISODate, addDays, seededRandom } from '@/lib/utils'

export const DATA_VERSION = 1
export const DEMO_USER_ID = 'demo-user'
export const DEMO_EMAIL = 'demo@studyos.app'
export const DEMO_PASSWORD = 'Demo@1234'

export function defaultSettings(): Settings {
  return {
    dailyGoalMinutes: 240,
    pomodoroFocus: 25,
    pomodoroShort: 5,
    pomodoroLong: 15,
    pomodoroCycles: 4,
    srsIntervals: [1, 3, 7, 15, 30],
    theme: 'dark',
    notifications: { enabled: true, sessions: true, revision: true, exams: true, streak: true },
    ai: { provider: 'offline', apiKey: '', model: 'gemini-2.0-flash', backendUrl: 'http://127.0.0.1:8000' },
  }
}

export function defaultProfile(): Profile {
  return {
    name: 'Sumanth Bandla',
    email: 'sumanth@example.com',
    college: 'RK College of Engineering',
    branch: 'B.Tech · Data Science (3rd Year)',
    year: '3rd Year',
    goal: 'Become a skilled Data Science / AI / Software Development professional while clearing all university subjects.',
    targetRole: 'Data Scientist / AI Engineer / Software Developer',
    bio: 'Beginner-to-intermediate learner following a structured daily system.',
    dailyGoalHours: 4,
  }
}

export function freshUserData(profile?: Partial<Profile>): UserData {
  return {
    version: DATA_VERSION,
    profile: { ...defaultProfile(), ...profile },
    settings: defaultSettings(),
    schedule: DEFAULT_SCHEDULE.map((b) => ({ ...b, id: uid('blk') })),
    scheduleOverrides: {},
    topicProgress: {},
    sessions: [],
    activeTimer: null,
    skills: {},
    submissions: [],
    quizAttempts: [],
    exams: [],
    revisions: [],
    projects: {},
    resources: DEFAULT_RESOURCES.map((r) => ({ ...r })),
    career: {
      checklist: Object.fromEntries(CAREER_ITEMS.map((i) => [i.id, false])),
      interviews: [],
      applications: [],
    },
    assignments: [],
    notes: [],
    notifications: [
      {
        id: uid('ntf'), type: 'system', title: 'Welcome to StudyOS 🚀',
        body: 'Your complete study ecosystem is ready. Start the timer, explore subjects, or open the AI Teacher.',
        at: new Date().toISOString(), read: false,
      },
    ],
    sentReminderKeys: [],
    customUnits: {},
    customSubjects: [],
    subjectOverrides: {},
    createdAt: new Date().toISOString(),
  }
}

// ---------------------------------------------------------------------------
// DEMO WORKSPACE — clearly labelled sample data so every chart is meaningful.
// ---------------------------------------------------------------------------

function dateTimeOn(date: ISODate, h: number, m: number): DateTime {
  const [y, mo, d] = date.split('-').map(Number)
  return new Date(y, mo - 1, d, h, m, 0, 0).toISOString()
}

export function buildDemoData(): UserData {
  const data = freshUserData({
    name: 'Sumanth (Demo Workspace)',
    email: DEMO_EMAIL,
  })
  const rand = seededRandom('studyos-demo-v1')
  const today = toISODate()

  // ---- Topic progress: complete early topics of every subject -------------
  const progress: Record<string, TopicProgress> = {}
  const completedTopicIds: string[] = []
  for (const s of SUBJECTS) {
    const flat = flattenTopics(s)
    const count = Math.min(flat.length, s.priority === 1 ? 9 : 5 + Math.floor(rand() * 3))
    for (let i = 0; i < count; i++) {
      const t = flat[i].topic
      const daysAgo = Math.floor(rand() * 28)
      progress[t.id] = {
        completed: true,
        completedAt: dateTimeOn(addDays(today, -daysAgo), 20, 0),
        mastery: 3 + Math.floor(rand() * 3),
        revised: Math.floor(rand() * 3),
      }
      completedTopicIds.push(t.id)
    }
  }
  data.topicProgress = progress

  // ---- Study sessions over the last 35 days --------------------------------
  const sessions: StudySession[] = []
  const universitySubjects = ['subj-ml', 'subj-cn', 'subj-se', 'subj-iot', 'subj-coa', 'subj-dmgt', 'subj-m4', 'subj-ads', 'subj-ids']
  const codingSubjects = ['subj-dsa', 'subj-py', 'subj-sql', 'subj-java']
  const templates: Array<{ h: number; m: number; mins: number; subjectPool: string[]; kind: StudySession['kind']; label?: string }> = [
    { h: 6, m: 5, mins: 28, subjectPool: universitySubjects, kind: 'pomodoro' },
    { h: 6, m: 35, mins: 55, subjectPool: codingSubjects, kind: 'focus' },
    { h: 18, m: 5, mins: 58, subjectPool: universitySubjects, kind: 'focus' },
    { h: 19, m: 35, mins: 55, subjectPool: codingSubjects, kind: 'pomodoro' },
    { h: 21, m: 5, mins: 22, subjectPool: universitySubjects, kind: 'focus' },
  ]

  for (let back = 34; back >= 0; back--) {
    const date = addDays(today, -back)
    const dow = new Date(date + 'T00:00:00').getDay()
    const weekend = dow === 0 || dow === 6
    // Keep the most recent 6 days active for a healthy streak; older days vary.
    const active = back <= 5 ? true : rand() > (weekend ? 0.35 : 0.18)
    if (!active) continue
    const blocks = weekend ? templates : templates.filter((_, i) => i !== 1 || rand() > 0.4)
    for (const tpl of blocks) {
      if (rand() < 0.12) continue // occasional missed block
      const mins = Math.max(10, tpl.mins + Math.floor(rand() * 16) - 8)
      const subjectId = tpl.subjectPool[Math.floor(rand() * tpl.subjectPool.length)]
      const start = dateTimeOn(date, tpl.h, tpl.m)
      const end = dateTimeOn(date, tpl.h, tpl.m + mins)
      sessions.push({
        id: uid('ses'),
        date,
        startedAt: start,
        endedAt: end,
        durationSec: mins * 60,
        productive: true,
        kind: tpl.kind,
        subjectId,
        pomodoroCycle: tpl.kind === 'pomodoro' ? 1 + Math.floor(rand() * 4) : undefined,
      })
    }
    // Some days include a second coding block on weekends
    if (weekend && rand() > 0.45) {
      const mins = 70 + Math.floor(rand() * 40)
      sessions.push({
        id: uid('ses'), date,
        startedAt: dateTimeOn(date, 15, 0), endedAt: dateTimeOn(date, 15, mins),
        durationSec: mins * 60, productive: true, kind: 'focus',
        subjectId: codingSubjects[Math.floor(rand() * codingSubjects.length)],
      })
    }
  }
  data.sessions = sessions.sort((a, b) => a.startedAt.localeCompare(b.startedAt))

  // ---- Skills progress ------------------------------------------------------
  const skillPlan: Record<string, { status: 'completed' | 'learning'; progress: number; score?: number }> = {
    python: { status: 'completed', progress: 100, score: 88 },
    pyfund: { status: 'completed', progress: 100, score: 85 },
    numpy: { status: 'completed', progress: 100, score: 82 },
    pandas: { status: 'completed', progress: 100, score: 84 },
    matplotlib: { status: 'completed', progress: 100, score: 80 },
    seaborn: { status: 'learning', progress: 70 },
    stats: { status: 'learning', progress: 65, score: 72 },
    probability: { status: 'learning', progress: 55 },
    eda: { status: 'learning', progress: 75 },
    cleaning: { status: 'learning', progress: 60 },
    sklearn: { status: 'learning', progress: 45 },
    linreg: { status: 'learning', progress: 80, score: 78 },
    logreg: { status: 'learning', progress: 60 },
    knn: { status: 'learning', progress: 50 },
    sqlskill: { status: 'learning', progress: 70, score: 81 },
    git: { status: 'completed', progress: 100, score: 90 },
    github: { status: 'completed', progress: 100 },
    vscode: { status: 'completed', progress: 100 },
    jupyter: { status: 'completed', progress: 100 },
    streamlit: { status: 'learning', progress: 40 },
    html: { status: 'completed', progress: 100 },
    css: { status: 'learning', progress: 65 },
    javascript: { status: 'learning', progress: 45 },
    fastapi: { status: 'learning', progress: 30 },
    genai: { status: 'learning', progress: 35 },
    prompt: { status: 'learning', progress: 55 },
  }
  const skills: UserData['skills'] = {}
  for (const s of SKILLS) {
    const p = skillPlan[s.id]
    if (p) skills[s.id] = { ...p, updatedAt: dateTimeOn(addDays(today, -Math.floor(rand() * 10)), 19, 0) }
  }
  data.skills = skills

  // ---- Coding submissions ---------------------------------------------------
  const submissions: Submission[] = []
  CHALLENGES.slice(0, 9).forEach((c, i) => {
    const passed = i < 7
    submissions.push({
      id: uid('sub'), challengeId: c.id, language: c.language,
      code: c.solution,
      status: passed ? 'passed' : 'failed',
      output: passed ? `All ${c.cases?.length ?? 3} test cases passed.` : '1 test case failed — review the hint.',
      passedCount: passed ? (c.cases?.length ?? 3) : Math.max(1, (c.cases?.length ?? 3) - 1),
      totalTests: c.cases?.length ?? 3,
      durationMs: 120 + Math.floor(rand() * 900),
      at: dateTimeOn(addDays(today, -Math.floor(rand() * 20)), 20, 0),
    })
  })
  data.submissions = submissions

  // ---- Quiz attempts --------------------------------------------------------
  const attempts: QuizAttempt[] = []
  for (let i = 0; i < 12; i++) {
    const qs = [...QUESTION_BANK].sort(() => rand() - 0.5).slice(0, 10)
    const correctCount = 5 + Math.floor(rand() * 5)
    const answers = qs.map((q, qi) => {
      const correct = qi < correctCount
      return { qid: q.id, chosen: correct ? q.answer : (q.answer + 1) % q.options.length, correct }
    })
    const date = addDays(today, -Math.floor(rand() * 24))
    attempts.push({
      id: uid('qa'), title: i % 3 === 0 ? 'Daily Assessment' : `${qs[0]?.topicTag ?? 'Mixed'} Quiz`,
      mode: i % 3 === 0 ? 'daily' : 'topic',
      subjectId: qs[0]?.subjectId,
      startedAt: dateTimeOn(date, 21, 0), endedAt: dateTimeOn(date, 21, 12),
      total: qs.length, correct: correctCount, scorePct: Math.round((correctCount / qs.length) * 100),
      durationSec: 420 + Math.floor(rand() * 300),
      answers,
      weakTags: correctCount < 8 ? [qs[correctCount]?.topicTag ?? 'Revision needed'] : [],
    })
  }
  data.quizAttempts = attempts.sort((a, b) => a.startedAt.localeCompare(b.startedAt))

  // ---- Exams ----------------------------------------------------------------
  data.exams = [
    { id: uid('exm'), title: 'ML Unit Test 2', subjectId: 'subj-ml', date: addDays(today, 5), time: '10:00', type: 'unit', totalMarks: 25, syllabus: 'Units 2–3: Regression & Classification', topicIds: [], createdAt: new Date().toISOString() },
    { id: uid('exm'), title: 'CN Mid Examination', subjectId: 'subj-cn', date: addDays(today, 12), time: '09:30', type: 'mid', totalMarks: 50, syllabus: 'Units 1–3', topicIds: [], createdAt: new Date().toISOString() },
    { id: uid('exm'), title: 'COA Supply Examination', subjectId: 'subj-coa', date: addDays(today, 24), time: '14:00', type: 'semester', totalMarks: 70, syllabus: 'Full syllabus', topicIds: [], createdAt: new Date().toISOString() },
    { id: uid('exm'), title: 'DMGT Supply Examination', subjectId: 'subj-dmgt', date: addDays(today, 31), time: '09:30', type: 'semester', totalMarks: 70, syllabus: 'Full syllabus', topicIds: [], createdAt: new Date().toISOString() },
    { id: uid('exm'), title: 'ML Model Mock Test', subjectId: 'subj-ml', date: addDays(today, -6), time: '21:00', type: 'mock', totalMarks: 40, syllabus: 'Units 1–4', topicIds: [], createdAt: new Date().toISOString() },
  ]

  // ---- Revision tasks -------------------------------------------------------
  const revisions: RevisionTask[] = []
  const intervals = data.settings.srsIntervals
  completedTopicIds.slice(0, 22).forEach((tid, i) => {
    const stage = i % intervals.length
    const dueOffset = stage === 0 ? -2 + (i % 4) : intervals[stage] - 6 + (i % 5)
    const done = dueOffset < 0 && rand() > 0.35
    revisions.push({
      id: uid('rev'), title: `Revision ${stage + 1} · topic`,
      subjectId: SUBJECTS.find((s) => s.units.some((u) => u.topics.some((t) => t.id === tid)))?.id,
      topicId: tid, kind: 'topic', stage: stage + 1,
      due: addDays(today, dueOffset), intervalDays: intervals[stage],
      repetitions: stage, ease: 2.5,
      status: done ? 'done' : 'pending',
      completedAt: done ? dateTimeOn(addDays(today, dueOffset + 1), 21, 20) : undefined,
      quality: done ? 3 + Math.floor(rand() * 3) : undefined,
      createdAt: dateTimeOn(addDays(today, -20), 21, 0),
    })
  })
  data.revisions = revisions

  // ---- Projects -------------------------------------------------------------
  data.projects = {
    'proj-basicanalysis': { status: 'done', progress: 100, tasks: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`t${i}`, true])), startedAt: addDays(today, -40), completedAt: addDays(today, -12), repoUrl: 'https://github.com/sumanth-bandla' },
    'proj-studentms': { status: 'building', progress: 65, tasks: { t0: true, t1: true, t2: true, t3: true, t4: true, t5: false, t6: false, t7: false }, startedAt: addDays(today, -20), notes: 'Database and CLI complete; reports module pending.' },
    'proj-studentperf': { status: 'building', progress: 35, tasks: { t0: true, t1: true, t2: false, t3: false, t4: false, t5: false }, startedAt: addDays(today, -10) },
    'proj-aistudy': { status: 'planning', progress: 15, tasks: { t0: true, t1: false, t2: false, t3: false } },
  }

  // ---- Career ---------------------------------------------------------------
  const checklist: Record<string, boolean> = {}
  CAREER_ITEMS.forEach((item, i) => { checklist[item.id] = i < 13 })
  data.career.checklist = checklist
  data.career.interviews = [
    { id: uid('iv'), date: addDays(today, -9), role: 'Python Developer (Mock)', score: 72, notes: 'Good basics; explain projects with more metrics. Revise generators and decorators.' },
    { id: uid('iv'), date: addDays(today, -2), role: 'Data Analyst (Mock)', score: 78, notes: 'Strong SQL joins; practice window functions and case-study structuring.' },
  ]
  data.career.applications = [
    { id: uid('app'), company: 'TCS Digital', role: 'Data Engineer Trainee', status: 'applied', date: addDays(today, -6), link: 'https://www.tcs.com/careers' },
    { id: uid('app'), company: 'Infosys', role: 'Systems Engineer', status: 'interview', date: addDays(today, -12) },
    { id: uid('app'), company: 'Startup (AI)', role: 'ML Intern', status: 'applied', date: addDays(today, -3) },
    { id: uid('app'), company: 'Wipro', role: 'Project Engineer', status: 'saved', date: addDays(today, -1) },
  ]

  // ---- Assignments ----------------------------------------------------------
  data.assignments = [
    { id: uid('asg'), title: 'CN: Subnetting worksheet (20 problems)', subjectId: 'subj-cn', due: addDays(today, 3), status: 'doing', priority: 'high', marks: 20, createdAt: new Date().toISOString() },
    { id: uid('asg'), title: 'ML: Regression assignment', subjectId: 'subj-ml', due: addDays(today, 6), status: 'todo', priority: 'high', marks: 25, createdAt: new Date().toISOString() },
    { id: uid('asg'), title: 'SE: SRS document for library system', subjectId: 'subj-se', due: addDays(today, 9), status: 'todo', priority: 'medium', marks: 15, createdAt: new Date().toISOString() },
    { id: uid('asg'), title: 'IoT: Sensor interfacing report', subjectId: 'subj-iot', due: addDays(today, 14), status: 'todo', priority: 'low', marks: 10, createdAt: new Date().toISOString() },
    { id: uid('asg'), title: 'DSA: 20 array/hashing problems', subjectId: 'subj-dsa', due: addDays(today, 2), status: 'doing', priority: 'high', createdAt: new Date().toISOString() },
  ]

  // ---- Notes ----------------------------------------------------------------
  data.notes = [
    { id: uid('note'), title: 'ML — Bias vs Variance (quick revision)', body: 'Bias = error from wrong assumptions (underfit). Variance = sensitivity to training noise (overfit).\n\nFix high bias: bigger model, more features, train longer.\nFix high variance: more data, regularisation, simpler model, cross-validation.', subjectId: 'subj-ml', topicId: 'ml-u4-t1', pinned: true, updatedAt: dateTimeOn(addDays(today, -1), 21, 30) },
    { id: uid('note'), title: 'CN — Subnetting trick', body: 'For /26: block size = 64, usable hosts = 62. Network addresses: .0, .64, .128, .192.\n\nAlways subtract 2 for network + broadcast.', subjectId: 'subj-cn', topicId: 'cn-u3-t1', pinned: true, updatedAt: dateTimeOn(addDays(today, -2), 21, 10) },
    { id: uid('note'), title: 'SQL — Window functions template', body: 'ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) as rn\n\nUse rn = 1 for top salary per department.', subjectId: 'subj-sql', topicId: 'sql-u3-t1', pinned: false, updatedAt: dateTimeOn(addDays(today, -4), 20, 0) },
    { id: uid('note'), title: 'Project ideas backlog', body: '1. RAG over college question papers\n2. Placement readiness dashboard\n3. IoT attendance system\n4. ML student performance app', pinned: false, updatedAt: dateTimeOn(addDays(today, -6), 18, 0) },
  ]

  // ---- Notifications --------------------------------------------------------
  data.notifications = [
    { id: uid('ntf'), type: 'exam', title: 'ML Unit Test in 5 days', body: 'Schedule 2 revision sessions for Regression & Classification.', at: dateTimeOn(today, 8, 0), read: false },
    { id: uid('ntf'), type: 'revision', title: 'Revision tasks due today', body: 'Open Revision Center and clear today’s spaced-repetition queue.', at: dateTimeOn(today, 7, 0), read: false },
    { id: uid('ntf'), type: 'streak', title: '6-day study streak 🔥', body: 'Complete one focused session today to keep it alive.', at: dateTimeOn(today, 6, 0), read: true },
  ]

  return data
}
