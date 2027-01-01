# 🚀 Deployment Guide

## 1. Vercel (frontend — recommended)

The frontend is 100% static and local-first.

### Dashboard import

1. Push to GitHub (`sumanth-bandla/study-application-`).
2. <https://vercel.com/new> → Import the repo.
3. **Root Directory: `frontend`** ← required.
4. Framework preset **Vite**; build `npm run build`; output `dist`; install `npm install --legacy-peer-deps`.
5. Deploy. `frontend/vercel.json` supplies SPA rewrites and immutable asset headers.

### CLI

```powershell
npm i -g vercel
cd frontend
vercel login
vercel --prod
```

No environment variables are required. If you later deploy the API, set `VITE_API_PROXY_TARGET` only for local dev; for production calls use the backend URL inside **Settings → AI → Backend URL**.

> The app uses HashRouter, so no server rewrite is strictly required.

## 2. Docker Compose (full stack on any VPS)

```bash
cp .env.example .env       # set JWT_SECRET and optional AI keys
docker compose up -d --build
docker compose ps
```

- Frontend: `http://<server-ip>:8080`
- API docs: `http://<server-ip>:8000/docs`

For a domain + HTTPS, put Caddy/Nginx Proxy Manager in front of ports 8080/8000.

## 3. Backend on Render / Railway / Fly

- **Root directory:** `backend`
- **Build:** `pip install -r requirements.txt`
- **Start:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Add a managed PostgreSQL and set:
  - `DATABASE_URL=postgresql+psycopg://USER:PASS@HOST:5432/DB?sslmode=require`
  - `JWT_SECRET=<32+ random chars>`
  - `CORS_ORIGINS=https://your-app.vercel.app`
  - Optional `GEMINI_API_KEY` / `OPENAI_API_KEY`
- The app creates tables on boot; optionally apply `migrations/001_initial.sql` first.

Generate a secret:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

## 4. Database migrations

- **Development:** SQLAlchemy `create_all` + idempotent seed.
- **Production Postgres:** `psql "$DATABASE_URL" -f backend/migrations/001_initial.sql`.
- For ongoing changes, introduce Alembic (`alembic init`) and autogenerate migrations.

## 5. Backup & recovery

### Frontend (localStorage data)

- **Backup:** Settings → **Export JSON backup** → save the file.
- **Restore:** Settings → **Import backup**.
- Manual: DevTools → Application → Local Storage → keys starting `studyos_`.

### PostgreSQL

```bash
# Backup
docker compose exec -T db pg_dump -U studyos studyos > backup-$(date +%F).sql

# Restore
cat backup-2027-01-01.sql | docker compose exec -T db psql -U studyos -d studyos
```

### SQLite

Stop the API, copy `backend/studyos.db`, restart.

## 6. Security checklist for public deployment

- [ ] Strong `JWT_SECRET`
- [ ] Restrict `CORS_ORIGINS` to your domain
- [ ] HTTPS everywhere (Vercel/Render provide it)
- [ ] Keep `ENABLE_CODE_EXEC=false`; use an isolated sandbox service for code execution
- [ ] Never commit `.env` (already in `.gitignore`)
- [ ] Rotate AI keys if exposed; keys entered in the browser stay in that browser only
- [ ] Schedule daily `pg_dump` backups (cron / managed backups)
