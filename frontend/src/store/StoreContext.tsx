import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from 'react'
import type { StoredUser, User, UserData } from '@/types'
import {
  freshUserData, buildDemoData, DEMO_USER_ID, DEMO_EMAIL, DEMO_PASSWORD,
} from '@/lib/seed'
import { safeJsonParse, uid } from '@/lib/utils'

const USERS_KEY = 'studyos_users_v1'
const SESSION_KEY = 'studyos_session_v1'
const THEME_KEY = 'studyos_theme_v1'
const dataKey = (userId: string) => `studyos_data_v1_${userId}`

// ---- password hashing (PBKDF2 via Web Crypto) ------------------------------

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 120_000, hash: 'SHA-256' },
    keyMaterial, 256,
  )
  return toHex(bits)
}

function makeSalt(): string {
  const arr = new Uint8Array(16)
  crypto.getRandomValues(arr)
  return Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('')
}

// ---- resilient merge so older saved data never crashes the app ------------

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function deepMerge<T>(base: T, override: unknown): T {
  if (override === undefined || override === null) return base
  if (Array.isArray(base)) return (Array.isArray(override) ? override : base) as T
  if (isPlainObject(base) && isPlainObject(override)) {
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) }
    for (const [k, v] of Object.entries(override)) {
      out[k] = k in out ? deepMerge((out as Record<string, unknown>)[k], v) : v
    }
    return out as T
  }
  return override as T
}

function loadUsers(): StoredUser[] {
  return safeJsonParse<StoredUser[]>(localStorage.getItem(USERS_KEY), [])
}

function loadData(userId: string): UserData | null {
  const raw = localStorage.getItem(dataKey(userId))
  if (!raw) return null
  const parsed = safeJsonParse<Partial<UserData> | null>(raw, null)
  if (!parsed) return null
  return deepMerge(freshUserData(), parsed)
}

export interface AuthResult {
  ok: boolean
  error?: string
}

interface StoreValue {
  user: User | null
  data: UserData | null
  ready: boolean
  login: (email: string, password: string) => Promise<AuthResult>
  register: (name: string, email: string, password: string) => Promise<AuthResult>
  loginDemo: () => Promise<void>
  logout: () => void
  mutate: (fn: (draft: UserData) => void) => void
  replaceData: (next: UserData) => void
  resetWorkspace: () => void
  exportData: () => string
  importData: (json: string) => AuthResult
  theme: 'dark' | 'light'
  toggleTheme: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<StoredUser[]>(() => loadUsers())
  const [userId, setUserId] = useState<string | null>(() => localStorage.getItem(SESSION_KEY))
  const [data, setData] = useState<UserData | null>(() => {
    const id = localStorage.getItem(SESSION_KEY)
    return id ? loadData(id) : null
  })
  const [ready, setReady] = useState(false)
  const [theme, setTheme] = useState<'dark' | 'light'>(
    () => (localStorage.getItem(THEME_KEY) as 'dark' | 'light') || 'dark',
  )
  const usersRef = useRef(users)
  usersRef.current = users

  // Ensure the demo account exists (with a correct hash) on first load.
  useEffect(() => {
    let cancelled = false
    async function ensureDemo() {
      const existing = usersRef.current.find((u) => u.id === DEMO_USER_ID)
      if (!existing) {
        const salt = makeSalt()
        const passwordHash = await hashPassword(DEMO_PASSWORD, salt)
        const demoUser: StoredUser = {
          id: DEMO_USER_ID, name: 'Demo Learner', email: DEMO_EMAIL,
          avatarColor: '#8b5cf6', createdAt: new Date().toISOString(), salt, passwordHash,
        }
        if (cancelled) return
        setUsers((prev) => {
          const next = [...prev, demoUser]
          localStorage.setItem(USERS_KEY, JSON.stringify(next))
          return next
        })
      }
      setReady(true)
    }
    ensureDemo()
    return () => { cancelled = true }
  }, [])

  // Persist current workspace data.
  useEffect(() => {
    if (userId && data) {
      localStorage.setItem(dataKey(userId), JSON.stringify(data))
    }
  }, [data, userId])

  // Apply theme to <html>.
  useEffect(() => {
    const t = data?.settings.theme ?? theme
    document.documentElement.classList.toggle('dark', t === 'dark')
    document.documentElement.style.colorScheme = t
    localStorage.setItem(THEME_KEY, t)
    if (!data) setTheme(t)
  }, [data?.settings.theme, theme, data])

  const publicUser = useCallback((u: StoredUser | null | undefined): User | null => {
    if (!u) return null
    const { passwordHash: _ph, salt: _s, ...rest } = u
    return rest
  }, [])

  const user = useMemo(
    () => publicUser(users.find((u) => u.id === userId)),
    [users, userId, publicUser],
  )

  const startSession = useCallback((id: string, userData?: UserData) => {
    localStorage.setItem(SESSION_KEY, id)
    setUserId(id)
    if (userData) {
      setData(userData)
    } else {
      setData(loadData(id) ?? freshUserData())
    }
  }, [])

  const register = useCallback(async (name: string, email: string, password: string): Promise<AuthResult> => {
    const cleanEmail = email.trim().toLowerCase()
    if (name.trim().length < 2) return { ok: false, error: 'Please enter your full name.' }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return { ok: false, error: 'Please enter a valid email address.' }
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' }
    if (usersRef.current.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists. Please log in.' }
    }
    const salt = makeSalt()
    const passwordHash = await hashPassword(password, salt)
    const newUser: StoredUser = {
      id: uid('usr'), name: name.trim(), email: cleanEmail,
      avatarColor: ['#6366f1', '#06b6d4', '#d946ef', '#10b981', '#f59e0b'][Math.floor(Math.random() * 5)],
      createdAt: new Date().toISOString(), salt, passwordHash,
    }
    const userData = freshUserData({ name: name.trim(), email: cleanEmail })
    const nextUsers = [...usersRef.current, newUser]
    usersRef.current = nextUsers
    setUsers(nextUsers)
    localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers))
    localStorage.setItem(dataKey(newUser.id), JSON.stringify(userData))
    startSession(newUser.id, userData)
    return { ok: true }
  }, [startSession])

  const login = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const cleanEmail = email.trim().toLowerCase()
    const account = usersRef.current.find((u) => u.email === cleanEmail)
    if (!account) return { ok: false, error: 'No account found with this email. Please register.' }
    const hash = await hashPassword(password, account.salt)
    if (hash !== account.passwordHash) return { ok: false, error: 'Incorrect password. Try again or use the demo workspace.' }
    startSession(account.id)
    return { ok: true }
  }, [startSession])

  const loginDemo = useCallback(async () => {
    let demo = usersRef.current.find((u) => u.id === DEMO_USER_ID)
    if (!demo) {
      const salt = makeSalt()
      const passwordHash = await hashPassword(DEMO_PASSWORD, salt)
      demo = {
        id: DEMO_USER_ID, name: 'Demo Learner', email: DEMO_EMAIL,
        avatarColor: '#8b5cf6', createdAt: new Date().toISOString(), salt, passwordHash,
      }
      const next = [...usersRef.current, demo]
      usersRef.current = next
      setUsers(next)
      localStorage.setItem(USERS_KEY, JSON.stringify(next))
    }
    const existing = loadData(DEMO_USER_ID)
    startSession(DEMO_USER_ID, existing ?? buildDemoData())
  }, [startSession])

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    setUserId(null)
    setData(null)
  }, [])

  const mutate = useCallback((fn: (draft: UserData) => void) => {
    setData((prev) => {
      if (!prev) return prev
      const draft: UserData = structuredClone(prev)
      fn(draft)
      return draft
    })
  }, [])

  const replaceData = useCallback((next: UserData) => setData(next), [])

  const resetWorkspace = useCallback(() => {
    if (!userId) return
    const account = usersRef.current.find((u) => u.id === userId)
    const fresh = freshUserData(account ? { name: account.name, email: account.email } : undefined)
    if (userId === DEMO_USER_ID) {
      setData(buildDemoData())
    } else {
      setData(fresh)
    }
  }, [userId])

  const exportData = useCallback(() => JSON.stringify({ app: 'StudyOS', version: 1, exportedAt: new Date().toISOString(), data }, null, 2), [data])

  const importData = useCallback((json: string): AuthResult => {
    try {
      const parsed = JSON.parse(json)
      const incoming = parsed?.data ?? parsed
      if (!incoming || typeof incoming !== 'object' || !incoming.settings) {
        return { ok: false, error: 'This file is not a valid StudyOS export.' }
      }
      const merged = deepMerge(freshUserData(), incoming)
      setData(merged)
      return { ok: true }
    } catch {
      return { ok: false, error: 'Could not parse the file. Please choose a valid JSON export.' }
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setData((prev) => {
      if (!prev) return prev
      const draft = structuredClone(prev)
      draft.settings.theme = draft.settings.theme === 'dark' ? 'light' : 'dark'
      return draft
    })
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  const value: StoreValue = {
    user, data, ready, login, register, loginDemo, logout,
    mutate, replaceData, resetWorkspace, exportData, importData, theme, toggleTheme,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
