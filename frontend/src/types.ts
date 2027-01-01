// ============================================================================
// StudyOS — Domain model (mirrors the FastAPI / SQLAlchemy schema in /backend)
// All timestamps are ISO strings; dates are local `YYYY-MM-DD` strings.
// ============================================================================

export type ID = string
export type ISODate = string
export type DateTime = string

// ---- Auth / profile --------------------------------------------------------

export interface User {
  id: ID
  name: string
  email: string
  avatarColor: string
  createdAt: DateTime
}

export interface StoredUser extends User {
  passwordHash: string
  salt: string
}

export interface Profile {
  name: string
  email: string
  college: string
  branch: string
  year: string
  goal: string
  targetRole: string
  bio: string
  dailyGoalHours: number
}

// ---- Planner ---------------------------------------------------------------

export type DayType = 'weekday' | 'weekend' | 'holiday' | 'exam'
export type BlockKind =
  | 'study'
  | 'class'
  | 'break'
  | 'personal'
  | 'meal'
  | 'exercise'
  | 'commute'
  | 'exam'

export interface ScheduleBlock {
  id: ID
  dayType: DayType
  start: string // HH:mm (24h)
  end: string
  title: string
  kind: BlockKind
  subjectId?: ID
  topic?: string
  customizable?: boolean
}

// ---- Curriculum ------------------------------------------------------------

export type SubjectCategory = 'regular' | 'supply' | 'foundation' | 'programming'

export interface TopicQuestion {
  q: string
  a: string
  marks?: 2 | 5 | 10
}

export interface TopicDiagram {
  kind: 'flow' | 'cycle' | 'layers' | 'tree'
  caption?: string
  nodes: string[]
}

export interface Topic {
  id: ID
  title: string
  summary: string
  points: string[]
  example?: string
  diagram?: TopicDiagram
  minutes: number
  level: 'beginner' | 'intermediate' | 'advanced'
  questions?: TopicQuestion[]
}

export interface Unit {
  id: ID
  title: string
  topics: Topic[]
}

export interface SubjectResourceLink {
  title: string
  type: 'docs' | 'video' | 'book' | 'course' | 'article' | 'practice'
  url: string
}

export interface Subject {
  id: ID
  code: string
  name: string
  category: SubjectCategory
  icon: string
  color: ColorKey
  active: boolean
  priority: 1 | 2 | 3
  credits: number
  description: string
  whyImportant: string
  outcomes: string[]
  resources: SubjectResourceLink[]
  units: Unit[]
}

export interface TopicProgress {
  completed: boolean
  completedAt?: DateTime
  mastery: number // 0..5 self-assessed
  revised: number
  notes?: string
}

// ---- Timer / sessions ------------------------------------------------------

export type TimerMode = 'pomodoro' | 'focus' | 'stopwatch' | 'countdown'
export type TimerPhase = 'focus' | 'short' | 'long' | 'free'

export interface ActiveTimer {
  mode: TimerMode
  phase: TimerPhase
  status: 'running' | 'paused'
  /** accumulated ms before the current running segment */
  baseMs: number
  /** epoch ms when current running segment started; null while paused */
  runStartedAt: number | null
  /** epoch ms of last persisted tick (used for crash recovery) */
  lastTickAt: number
  plannedMs?: number
  cycle: number
  productive: boolean
  subjectId?: ID
  topicId?: ID
  challengeId?: ID
  label?: string
}

export interface StudySession {
  id: ID
  date: ISODate
  startedAt: DateTime
  endedAt: DateTime
  durationSec: number
  productive: boolean
  kind: TimerMode | 'manual'
  subjectId?: ID
  topicId?: ID
  challengeId?: ID
  note?: string
  pomodoroCycle?: number
}

// ---- Skills roadmap --------------------------------------------------------

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced'
export type SkillStatus = 'not-started' | 'learning' | 'completed'

export interface SkillResource {
  label: string
  url: string
  kind: 'docs' | 'course' | 'video' | 'practice' | 'book'
}

export interface Skill {
  id: ID
  name: string
  category: string
  level: SkillLevel
  icon: string
  color: ColorKey
  tagline: string
  what: string
  why: string
  prerequisites: ID[]
  firstSteps: string[]
  resources: SkillResource[]
  exercises: string[]
  miniProjects: string[]
  recommended?: boolean
}

export interface SkillProgress {
  status: SkillStatus
  progress: number // 0..100
  score?: number // latest assessment 0..100
  updatedAt?: DateTime
}

// ---- Coding lab ------------------------------------------------------------

export type CodeLanguage = 'python' | 'java' | 'javascript' | 'sql' | 'dsa'
export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface ChallengeCase {
  /** expression call, e.g. twoSum([2,7,11,15], 9) */
  call: string
  /** expected JSON-serialisable value */
  expected: unknown
}

export interface Challenge {
  id: ID
  title: string
  language: CodeLanguage
  difficulty: Difficulty
  category: string
  description: string
  starterCode: string
  solution: string
  hints: string[]
  cases?: ChallengeCase[]
  /** function under test (derived from first case call when omitted) */
  fnName?: string
  /** for stdout / SQL result challenges */
  expectedOutput?: string
  /** expected SQL result rows (objects keyed by column name) */
  expectedRows?: Array<Record<string, unknown>>
  sqlSetup?: string
  sqlQuery?: string
  tags: string[]
  xp: number
}

export interface Submission {
  id: ID
  challengeId: ID
  language: CodeLanguage
  code: string
  status: 'passed' | 'failed' | 'run'
  output: string
  passedCount: number
  totalTests: number
  durationMs: number
  at: DateTime
}

// ---- Quizzes ---------------------------------------------------------------

export interface QuizQuestion {
  id: ID
  subjectId?: ID
  skillId?: ID
  topicTag: string
  question: string
  options: string[]
  answer: number
  explanation: string
  marks: number
  difficulty: Difficulty
}

export interface QuizAnswer {
  qid: ID
  chosen: number
  correct: boolean
}

export interface QuizAttempt {
  id: ID
  title: string
  mode: 'topic' | 'daily' | 'mock' | 'custom'
  subjectId?: ID
  startedAt: DateTime
  endedAt: DateTime
  total: number
  correct: number
  scorePct: number
  durationSec: number
  answers: QuizAnswer[]
  weakTags: string[]
}

// ---- Exams / revision ------------------------------------------------------

export interface Exam {
  id: ID
  title: string
  subjectId: ID
  date: ISODate
  time?: string
  type: 'unit' | 'mid' | 'semester' | 'mock' | 'practice'
  totalMarks: number
  syllabus: string
  topicIds: ID[]
  createdAt: DateTime
}

export interface RevisionTask {
  id: ID
  title: string
  subjectId?: ID
  topicId?: ID
  kind: 'topic' | 'quiz' | 'mock' | 'custom'
  stage: number // 1 first ... 4 final, 0 custom
  due: ISODate
  intervalDays: number
  repetitions: number
  ease: number
  status: 'pending' | 'done'
  completedAt?: DateTime
  quality?: number
  createdAt: DateTime
}

// ---- Projects --------------------------------------------------------------

export interface ProjectModule {
  name: string
  desc: string
}

export interface ProjectStage {
  title: string
  weeks: string
  tasks: string[]
}

export interface Project {
  id: ID
  title: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  category: string
  icon: string
  color: ColorKey
  tagline: string
  problem: string
  objectives: string[]
  technologies: string[]
  languages: string[]
  architecture: string
  modules: ProjectModule[]
  stages: ProjectStage[]
  testing: string[]
  deployment: string[]
  githubGuide: string[]
  outcomes: string[]
}

export interface ProjectState {
  status: 'idea' | 'planning' | 'building' | 'done'
  progress: number
  tasks: Record<string, boolean>
  repoUrl?: string
  startedAt?: DateTime
  completedAt?: DateTime
  notes?: string
}

// ---- Library ---------------------------------------------------------------

export type ResourceType =
  | 'pdf'
  | 'doc'
  | 'docs'
  | 'video'
  | 'link'
  | 'book'
  | 'paper'
  | 'playlist'
  | 'file'
  | 'course'
  | 'practice'

export interface Resource {
  id: ID
  title: string
  type: ResourceType
  subjectId?: ID
  topic?: string
  url?: string
  fileName?: string
  fileSize?: number
  tags: string[]
  description?: string
  rating: number // 0..5
  bookmarked: boolean
  completed: boolean
  notes?: string
  addedAt: DateTime
  builtin?: boolean
}

// ---- Career ----------------------------------------------------------------

export interface CareerItem {
  id: ID
  category:
    | 'DSA'
    | 'Python'
    | 'SQL'
    | 'ML'
    | 'Aptitude'
    | 'Communication'
    | 'Resume'
    | 'Portfolio'
    | 'LinkedIn'
    | 'Interview'
  title: string
  detail: string
  action: string
}

export interface MockInterview {
  id: ID
  date: ISODate
  role: string
  score: number
  notes: string
}

export interface JobApplication {
  id: ID
  company: string
  role: string
  status: 'saved' | 'applied' | 'interview' | 'offer' | 'rejected'
  date: ISODate
  link?: string
}

export interface CareerState {
  checklist: Record<string, boolean>
  interviews: MockInterview[]
  applications: JobApplication[]
}

// ---- Assignments / notes ---------------------------------------------------

export interface Assignment {
  id: ID
  title: string
  subjectId: ID
  due: ISODate
  status: 'todo' | 'doing' | 'done'
  priority: 'low' | 'medium' | 'high'
  marks?: number
  description?: string
  createdAt: DateTime
}

export interface Note {
  id: ID
  title: string
  body: string
  subjectId?: ID
  topicId?: ID
  pinned: boolean
  updatedAt: DateTime
}

// ---- Notifications / settings ---------------------------------------------

export interface AppNotification {
  id: ID
  key?: string
  type: 'exam' | 'revision' | 'streak' | 'system' | 'session' | 'career'
  title: string
  body: string
  at: DateTime
  read: boolean
}

export interface NotificationSettings {
  enabled: boolean
  sessions: boolean
  revision: boolean
  exams: boolean
  streak: boolean
}

export type AIProvider = 'offline' | 'gemini' | 'openai' | 'backend'

export interface AISettings {
  provider: AIProvider
  apiKey: string
  model: string
  backendUrl: string
}

export interface Settings {
  dailyGoalMinutes: number
  pomodoroFocus: number
  pomodoroShort: number
  pomodoroLong: number
  pomodoroCycles: number
  srsIntervals: number[]
  theme: 'dark' | 'light'
  notifications: NotificationSettings
  ai: AISettings
}

// ---- Aggregate per-user data ----------------------------------------------

export interface UserData {
  version: number
  profile: Profile
  settings: Settings
  schedule: ScheduleBlock[]
  scheduleOverrides: Record<ISODate, DayType>
  topicProgress: Record<string, TopicProgress>
  sessions: StudySession[]
  activeTimer: ActiveTimer | null
  skills: Record<string, SkillProgress>
  submissions: Submission[]
  quizAttempts: QuizAttempt[]
  exams: Exam[]
  revisions: RevisionTask[]
  projects: Record<string, ProjectState>
  resources: Resource[]
  career: CareerState
  assignments: Assignment[]
  notes: Note[]
  notifications: AppNotification[]
  sentReminderKeys: string[]
  /** User-imported units appended to built-in subjects, keyed by subject id. */
  customUnits: Record<string, Unit[]>
  /** User-created subjects (e.g. replaced or additional electives). */
  customSubjects: Subject[]
  /** Per-user activation / priority overrides for built-in subjects. */
  subjectOverrides: Record<string, { active?: boolean; priority?: 1 | 2 | 3 }>
  createdAt: DateTime
}

export type ColorKey =
  | 'indigo'
  | 'violet'
  | 'fuchsia'
  | 'cyan'
  | 'blue'
  | 'emerald'
  | 'teal'
  | 'amber'
  | 'orange'
  | 'rose'
  | 'pink'
  | 'red'
  | 'lime'
  | 'sky'
  | 'slate'
