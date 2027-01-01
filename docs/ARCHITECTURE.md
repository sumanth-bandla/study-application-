# 🏗️ Architecture

## Overview

StudyOS is a **local-first** application with an optional cloud backend.

```
┌─────────────────────────────── Frontend (React SPA) ───────────────────────────────┐
│  Pages (16)  →  Components  →  Context stores  →  Domain engines (lib/)             │
│                                      │                                               │
│                          localStorage (per-user keys)                                │
│                                      │                                               │
│              Optional REST /api ─────┼──────────────► FastAPI (modular routers)      │
│                                      │                     │                          │
│                          Browser sandboxes                SQLAlchemy 2               │
│              (Web Worker · Pyodide · AlaSQL)               │                          │
│                                                      SQLite / PostgreSQL             │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

## Frontend design

- **React 18 + TypeScript + Vite**, HashRouter (works on any static host).
- **Tailwind** design system with CSS variables, glass cards, gradient mesh background, 3D `Tilt` surfaces and CSS keyframe animations.
- **State**
  - `StoreContext` — users, PBKDF2 password hashing (Web Crypto), per-user `UserData` persistence under `studyos_data_v1_<userId>`, JSON export/import, theme.
  - `TimerContext` — single active timer, 250 ms UI clock, 3 s heartbeat, crash recovery from `lastTickAt`, Pomodoro phase state machine, session commit.
- **Domain engines (`src/lib/`)**
  - `analytics.ts` — all metrics are pure functions of `sessions / submissions / quizAttempts / topicProgress / revisions`.
  - `srs.ts` — staged 1/3/7/15/30 tasks + SM-2-style review scheduling.
  - `codeRunner.ts` — JS Blob Worker (5 s timeout), Pyodide WASM Python, AlaSQL in-memory SQL, Java via backend.
  - `tutor.ts` — curriculum search + lesson/flashcard/question builder (offline AI brain).
  - `aiClient.ts` — provider abstraction: offline / Gemini / OpenAI-compatible / FastAPI proxy.
  - `syllabusImport.ts` — PDF (pdf.js), DOCX (mammoth), PPTX (JSZip XML), TXT extraction + heuristic unit/topic parser.
- **Curriculum data** is code (`src/data/`) with stable IDs (`cn-u3-t2`) so progress keys never drift.

## Backend design

- **FastAPI modular monolith** (`app/routers/`): `auth`, `curriculum`, `tracking`, `practice`, `career`, `ai`.
- **SQLAlchemy 2** models for the 23 required tables; JSON columns only for nested payloads.
- **Auth:** PBKDF2-HMAC-SHA256 + JWT (PyJWT).
- **Migrations:** `migrations/001_initial.sql` (reviewed PostgreSQL DDL); dev uses `create_all` + idempotent `seed.py`.
- **Code execution** is gated by `ENABLE_CODE_EXEC` (default false); production should use an isolated container.

## Data ownership

All user-owned rows carry `user_id` with indexes and cascade deletes. Curriculum/bank tables (`subjects`, `topics`, `skills`, `coding_challenges`, `quiz_questions`, `projects`) are global; `learning_resources` supports both curated (`user_id NULL, builtin true`) and personal rows.

## Key flows

1. **Study a topic:** Subjects → Subject → Study → TopicModal → Mark studied → `completeTopicWithSchedule` writes progress + 5 revision tasks.
2. **Run code:** Practice → challenge → `runChallenge` → sandbox → result → `CodingSubmission` persisted → analytics accuracy updates.
3. **Pomodoro:** TimerContext phase machine → focus completion saves a productive `StudySession`; break sessions are never counted.
4. **Exam prep:** Exams → Prepare → `buildExamPlan` distributes incomplete topics across remaining days → optional task creation in Revision Center.
5. **Reminders:** `ReminderEngine` evaluates due revisions/exams/streak every 5 minutes and writes deduplicated notifications.
