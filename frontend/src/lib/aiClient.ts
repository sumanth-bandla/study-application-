import type { AISettings, Profile } from '@/types'
import { offlineReply } from '@/lib/tutor'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface AIContext {
  profile?: Profile
  subjectName?: string
  topicTitle?: string
  topicSummary?: string
  level?: string
}

export function buildSystemPrompt(ctx: AIContext): string {
  return [
    'You are StudyOS AI Teacher — a patient Senior AI Software Architect, Data Science Mentor and Programming Instructor.',
    'Teach in simple English, one concept at a time, step by step. Use real-world examples, small code blocks when useful, and end with a quick check question.',
    'Never claim a university topic is completed; completion is controlled by the learner.',
    'If asked for exam answers, explain the reasoning and structure answers for 2/5/10 marks where relevant.',
    ctx.profile ? `Learner profile: ${ctx.profile.year} ${ctx.profile.branch}; goal: ${ctx.profile.goal}. Preference: simple English, practical examples.` : '',
    ctx.subjectName ? `Current subject: ${ctx.subjectName}.` : '',
    ctx.topicTitle ? `Current topic: ${ctx.topicTitle} (${ctx.level ?? 'intermediate'}). Summary: ${ctx.topicSummary ?? ''}` : '',
    'Keep answers focused and well formatted with short headings, bullets and code blocks.',
  ].filter(Boolean).join('\n')
}

async function callGemini(messages: ChatMessage[], settings: AISettings, system: string): Promise<string> {
  const model = settings.model || 'gemini-2.0-flash'
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(settings.apiKey)}`
  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }))
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents,
      generationConfig: { temperature: 0.6, maxOutputTokens: 1400 },
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Gemini request failed (${res.status})`)
  }
  const data = await res.json()
  return data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') || 'No response received.'
}

async function callOpenAICompatible(messages: ChatMessage[], settings: AISettings, system: string): Promise<string> {
  // Works with OpenAI and any OpenAI-compatible endpoint via model/base URL override.
  const base = settings.backendUrl?.includes('openai') ? settings.backendUrl : 'https://api.openai.com/v1'
  const res = await fetch(`${base.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${settings.apiKey}` },
    body: JSON.stringify({
      model: settings.model || 'gpt-4o-mini',
      messages: [{ role: 'system', content: system }, ...messages.filter((m) => m.role !== 'system')],
      temperature: 0.6,
      max_tokens: 1200,
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `AI request failed (${res.status})`)
  }
  const data = await res.json()
  return data?.choices?.[0]?.message?.content ?? 'No response received.'
}

async function callBackend(messages: ChatMessage[], settings: AISettings, system: string): Promise<string> {
  const res = await fetch(`${settings.backendUrl.replace(/\/$/, '')}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, system }),
  })
  if (!res.ok) throw new Error(`Backend AI proxy unavailable (${res.status}). Is FastAPI running?`)
  const data = await res.json()
  return data.reply
}

export async function aiChat(
  history: ChatMessage[],
  settings: AISettings,
  ctx: AIContext = {},
): Promise<{ text: string; mode: string }> {
  const system = buildSystemPrompt(ctx)
  const lastUser = [...history].reverse().find((m) => m.role === 'user')?.content ?? ''

  try {
    if (settings.provider === 'gemini' && settings.apiKey) {
      return { text: await callGemini(history, settings, system), mode: 'Gemini' }
    }
    if (settings.provider === 'openai' && settings.apiKey) {
      return { text: await callOpenAICompatible(history, settings, system), mode: 'OpenAI' }
    }
    if (settings.provider === 'backend') {
      return { text: await callBackend(history, settings, system), mode: 'Backend AI' }
    }
  } catch (e) {
    // Graceful fallback so the teacher never appears broken.
    const fallback = offlineReply(lastUser, ctx.topicTitle ? undefined : undefined)
    return {
      text: `⚠️ The live AI provider failed: **${(e as Error).message}**\n\nI switched to the built-in curriculum tutor:\n\n${fallback.text}`,
      mode: 'Offline (fallback)',
    }
  }

  const reply = offlineReply(lastUser)
  return { text: reply.text, mode: 'Offline Tutor' }
}

/** Generate quiz questions via LLM as JSON; returns null when unavailable. */
export async function aiGenerateQuestions(
  topic: string,
  count: number,
  settings: AISettings,
): Promise<Array<{ question: string; options: string[]; answer: number; explanation: string }> | null> {
  if (settings.provider === 'offline' || !settings.apiKey) return null
  const prompt = `Generate ${count} multiple-choice questions for the topic "${topic}" for an Indian B.Tech Data Science student.
Return ONLY valid JSON: {"questions":[{"question":"...","options":["A","B","C","D"],"answer":0,"explanation":"..."}]}.
Questions must be technically correct, answer index 0-3, and explanations concise.`
  try {
    const { text } = await aiChat([{ role: 'user', content: prompt }], settings)
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) return null
    const parsed = JSON.parse(match[0])
    return Array.isArray(parsed.questions) ? parsed.questions : null
  } catch {
    return null
  }
}
