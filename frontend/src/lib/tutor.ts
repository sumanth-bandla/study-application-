import type { TopicQuestion } from '@/types'
import { getTopic, searchCurriculum, SUBJECTS, flattenTopics } from '@/data/subjects'
import { QUESTION_BANK } from '@/data/questions'

export interface Flashcard {
  front: string
  back: string
}

export interface LessonSection {
  heading: string
  bullets?: string[]
  paragraphs?: string[]
  code?: string
}

export interface Lesson {
  topicId: string
  title: string
  subjectName: string
  subjectCode: string
  level: string
  minutes: number
  intro: string
  sections: LessonSection[]
  example?: string
  diagram?: { kind: string; caption?: string; nodes: string[] }
  keyPoints: string[]
  questions: TopicQuestion[]
  flashcards: Flashcard[]
  related: Array<{ topicId: string; title: string; code: string }>
}

const STUDY_TIPS: Record<string, string[]> = {
  beginner: [
    'Read the summary first, then the key points — do not try to memorise everything at once.',
    'Write one example of your own after each concept.',
    'If a term is new, note it down and look it up before moving ahead.',
  ],
  intermediate: [
    'Explain the concept aloud in simple English (Feynman technique).',
    'Connect it to a real system you have used (apps, websites, college).',
    'Attempt one question or coding exercise immediately after learning.',
  ],
  advanced: [
    'Compare this approach with alternatives and note trade-offs.',
    'Derive or reconstruct the key steps without looking at notes.',
    'Use it in a small project or teach it to someone.',
  ],
}

export function buildLesson(topicId: string): Lesson | null {
  const found = getTopic(topicId)
  if (!found) return null
  const { subject, topic, unitTitle } = found

  const sections: LessonSection[] = [
    {
      heading: '1. Big idea',
      paragraphs: [topic.summary],
    },
    {
      heading: '2. Key points',
      bullets: topic.points,
    },
  ]

  if (topic.example) {
    sections.push({ heading: '3. Worked example', paragraphs: [topic.example] })
  }

  sections.push({
    heading: topic.example ? '4. How to learn this well' : '3. How to learn this well',
    bullets: STUDY_TIPS[topic.level] ?? STUDY_TIPS.intermediate,
  })

  sections.push({
    heading: topic.example ? '5. Check your understanding' : '4. Check your understanding',
    paragraphs: [
      'Answer the practice questions below without looking at the notes, then compare. Mark the topic complete only after you can explain the key points and answer at least one question correctly.',
    ],
  })

  const questions: TopicQuestion[] = topic.questions?.length
    ? topic.questions
    : questionsForTopic(topicId, 4).map((q) => ({ q: q.question, a: q.options[q.answer], marks: q.marks as 2 | 5 | 10 }))

  const flashcards: Flashcard[] = [
    ...topic.points.slice(0, 5).map((p, i) => ({
      front: `${topic.title} — key idea ${i + 1}`,
      back: p,
    })),
    ...(topic.questions ?? []).slice(0, 4).map((q) => ({ front: q.q, back: q.a })),
  ]

  // Related topics: neighbours in the same unit + same subject.
  const unit = subject.units.find((u) => u.title === unitTitle)
  const related: Lesson['related'] = []
  if (unit) {
    for (const t of unit.topics) {
      if (t.id !== topic.id) related.push({ topicId: t.id, title: t.title, code: subject.code })
    }
  }

  return {
    topicId,
    title: topic.title,
    subjectName: subject.name,
    subjectCode: subject.code,
    level: topic.level,
    minutes: topic.minutes,
    intro: topic.summary,
    sections,
    example: topic.example,
    diagram: topic.diagram,
    keyPoints: topic.points,
    questions,
    flashcards,
    related: related.slice(0, 6),
  }
}

/** Pick the most relevant bank questions for a topic. */
export function questionsForTopic(topicId: string, n = 5) {
  const found = getTopic(topicId)
  if (!found) return QUESTION_BANK.slice(0, n)
  const { subject, topic } = found
  const titleWords = topic.title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3)
  const scored = QUESTION_BANK.map((q) => {
    let score = 0
    if (q.subjectId === subject.id) score += 5
    const hay = `${q.topicTag} ${q.question}`.toLowerCase()
    for (const w of titleWords) if (hay.includes(w)) score += 2
    if (q.topicTag.toLowerCase().includes(topic.title.toLowerCase().slice(0, 6))) score += 3
    return { q, score }
  })
  const matched = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).map((s) => s.q)
  if (matched.length >= n) return matched.slice(0, n)
  const sameSubject = QUESTION_BANK.filter((q) => q.subjectId === subject.id && !matched.includes(q))
  return [...matched, ...sameSubject].slice(0, n)
}

export interface TutorReply {
  text: string
  topicId?: string
  suggestions?: string[]
}

/** Curriculum-grounded offline response used when no LLM API key is configured. */
export function offlineReply(message: string, contextTopicId?: string): TutorReply {
  const text = message.trim()
  const lower = text.toLowerCase()

  if (/^(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/.test(lower)) {
    return {
      text: 'Hello! I am your offline AI Teacher. I can explain any topic from your 23 subjects step by step, generate practice questions and flashcards, and suggest what to learn next.\n\nTry asking: **“Explain gradient descent”**, **“Teach me SQL joins”**, or open a topic from the Subjects page and press “Teach this”.',
      suggestions: ['Explain Machine Learning', 'Teach me SQL JOINs', 'What should I study today?'],
    }
  }

  if (/(what should i (study|learn)|next|today|plan)/.test(lower)) {
    return {
      text: 'A good daily order is:\n1. **Morning revision (20–30 min)** — yesterday’s topics and due revision tasks.\n2. **One university subject block (60 min)** — currently ML/CN priority.\n3. **Coding lab (60 min)** — one challenge + DSA pattern.\n4. **Night assessment (20 min)** — 10 MCQs + quick notes.\n\nOpen the Dashboard for your exact pending revisions and today’s goal, or the Planner to adjust timings.',
      suggestions: ['Explain spaced repetition', 'Give me a Python exercise', 'How do I start DSA?'],
    }
  }

  if (/(quiz|test|mcq|question)/.test(lower) && contextTopicId) {
    const qs = questionsForTopic(contextTopicId, 5)
    return {
      text: `I picked ${qs.length} questions for this topic. Open the **Practice → MCQ Quiz** tab to attempt them with instant scoring and explanations.`,
      topicId: contextTopicId,
      suggestions: ['Explain this topic simply', 'Give me flashcards'],
    }
  }

  // Curriculum search.
  const results = searchCurriculum(text, 3)
  if (results.length) {
    const top = results[0]
    const lesson = buildLesson(top.topic.id)
    const more = results.slice(1, 3).map((r) => `• ${r.topic.title} (${r.subject.code})`).join('\n')
    return {
      text:
        `**${top.topic.title}** — ${top.subject.name}\n\n${top.topic.summary}\n\n**Key points:**\n${top.topic.points.map((p) => `• ${p}`).join('\n')}` +
        (lesson?.example ? `\n\n**Example:** ${lesson.example}` : '') +
        `\n\nWould you like the full step-by-step lesson with diagrams, questions and flashcards? Press **Teach this topic** below.` +
        (more ? `\n\n**Related:**\n${more}` : ''),
      topicId: top.topic.id,
      suggestions: ['Teach this topic fully', 'Give me practice questions', 'Explain in even simpler words'],
    }
  }

  // Generic study-skill answers.
  if (/(spaced repetition|revision|remember|forget)/.test(lower)) {
    return {
      text: 'Spaced repetition means reviewing a topic at increasing intervals (1 → 3 → 7 → 15 → 30 days) instead of re-reading it repeatedly. In StudyOS, completing a topic automatically schedules these revisions in the Revision Center. Rate each review honestly; forgotten topics restart at a 1-day interval.',
      suggestions: ['How do I take better notes?', 'What is active recall?'],
    }
  }
  if (/(active recall|notes?|note taking)/.test(lower)) {
    return {
      text: 'Active recall means closing the book and retrieving the answer from memory — for example writing everything you remember after reading, or solving questions. Combine it with spaced repetition: learn → self-test → review after 1/3/7 days. The Notes page and flashcards in each lesson support this.',
    }
  }

  return {
    text: `I could not find an exact curriculum match for “${text.slice(0, 80)}”. Try naming the subject or topic, for example:\n• “Explain TCP three-way handshake”\n• “What is normalization in DBMS?”\n• “Teach me Pandas GroupBy”\n\nYou can also browse **Subjects**, open any topic, and press **AI Teach** for a complete lesson. For unrestricted AI answers, add a free Gemini API key in **Settings → AI Teacher** (the key stays in your browser).`,
    suggestions: ['Explain Machine Learning', 'What is a binary search tree?', 'Explain REST API'],
  }
}

/** Find a topic id from free text (used by chat "Teach this" actions). */
export function findTopicId(text: string): string | undefined {
  return searchCurriculum(text, 1)[0]?.topic.id
}

export function allTopicOptions(): Array<{ topicId: string; label: string }> {
  const out: Array<{ topicId: string; label: string }> = []
  for (const s of SUBJECTS) {
    for (const { topic } of flattenTopics(s)) {
      out.push({ topicId: topic.id, label: `${s.code} · ${topic.title}` })
    }
  }
  return out
}

// Re-export for pages that want the bank through the tutor module.
export { QUESTION_BANK }
