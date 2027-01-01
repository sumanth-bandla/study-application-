# 🔌 API Reference

Base URL (local): `http://127.0.0.1:8000` · Interactive docs: **`/docs`** (Swagger) and `/redoc`.

All endpoints except `/health`, `/api/auth/register`, `/api/auth/login` require header:

```
Authorization: Bearer <access_token>
```

## Auth

| Method | Path | Body / Notes |
|---|---|---|
| POST | `/api/auth/register` | `{name,email,password}` → `{access_token, token_type, user}` |
| POST | `/api/auth/login` | `{email,password}` → token |
| GET | `/api/auth/me` | Current user + profile |

## Curriculum

| Method | Path | Description |
|---|---|---|
| GET | `/api/subjects` | Subjects with nested units → topics |
| GET | `/api/subjects/{id}` | One subject tree |
| POST | `/api/subjects` | Create subject with nested `units[].topics[]` |
| GET | `/api/skills` | Skill roadmap |
| GET | `/api/resources` | Curated + personal resources |
| POST | `/api/resources` | Add resource |
| PATCH | `/api/resources/{id}` | Update rating/bookmark/notes |
| DELETE | `/api/resources/{id}` | Delete personal resource |

## Planning & tracking

| Method | Path |
|---|---|
| GET/POST | `/api/planner` · PUT/DELETE `/api/planner/{id}` |
| GET/POST | `/api/sessions` · DELETE `/api/sessions/{id}` |
| GET | `/api/progress` · PUT `/api/progress/{topicId}` |
| GET/POST | `/api/revisions` · DELETE `/api/revisions/{id}` · POST `/api/revisions/{id}/review` |
| GET/POST | `/api/exams` · PUT/DELETE `/api/exams/{id}` |
| GET/POST | `/api/assignments` · PATCH/DELETE `/api/assignments/{id}` |
| GET | `/api/notifications` · POST `/api/notifications/read-all` |
| GET | `/api/analytics/summary` |

### Review body

```json
{ "quality": 5 }
```
Quality 0–5; below 3 restarts the interval at 1 day.

## Practice

| Method | Path | Description |
|---|---|---|
| GET | `/api/challenges?language=python` | Coding challenge bank |
| GET | `/api/challenges/{key}` | One challenge |
| GET/POST | `/api/submissions` | Submission history / record result |
| GET | `/api/quiz-questions?subject_id=&tag=` | MCQ bank |
| GET/POST | `/api/quiz-attempts` | Quiz history / save attempt |
| POST | `/api/code/run` | `{language:"python", code:"..."}` — **503 unless `ENABLE_CODE_EXEC=true`** |

## Projects & career

| Method | Path |
|---|---|
| GET | `/api/projects` |
| GET | `/api/project-tasks` · PUT `/api/project-tasks/{projectKey}` |
| GET/PUT | `/api/career-state` |

## AI

`POST /api/ai/chat`

```json
{
  "system": "You are StudyOS AI Teacher…",
  "messages": [{"role": "user", "content": "Explain gradient descent"}]
}
```

Response: `{ "reply": "...", "provider": "gemini|openai|offline" }`.

## Example (PowerShell)

```powershell
$login = Invoke-RestMethod -Method Post http://127.0.0.1:8000/api/auth/login `
  -ContentType 'application/json' `
  -Body '{"email":"demo@studyos.app","password":"Demo@1234"}'
$h = @{ Authorization = "Bearer $($login.access_token)" }
Invoke-RestMethod http://127.0.0.1:8000/api/analytics/summary -Headers $h
```

## Status codes

`200/201` success · `204` deleted · `401` bad/missing token · `404` missing resource · `409` duplicate email · `422` validation · `503` code runner disabled.
