# AI Resume Builder Monorepo

Production-ready starter monorepo for an AI Resume Builder SaaS built with Next.js and FastAPI.

## Stack

- Frontend: Next.js 14, TypeScript, Tailwind CSS, shadcn-style UI primitives, Axios
- Backend: FastAPI, SQLAlchemy, Pydantic, JWT auth foundation
- Database: PostgreSQL

## Structure

```text
resume-builder/
  frontend/
  backend/
  docs/
```

## Recommended Deployment

- Frontend: Vercel
- Backend API: Render
- Database: Render Postgres

The repo includes [render.yaml](/C:/Ai%20Resume%20Builder/resume-builder/render.yaml) to provision the FastAPI backend and Postgres on Render, while the Next.js app in [frontend](/C:/Ai%20Resume%20Builder/resume-builder/frontend) is intended to be deployed to Vercel with the project root directory set to `frontend`.

## Quick Start

1. Copy environment variables:

```powershell
Copy-Item .env.example .env
```

2. Start PostgreSQL locally and create a database named `resume_builder`.

3. Frontend setup:

```powershell
cd frontend
npm install
npm run dev
```

4. Backend setup:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

5. Open:

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend docs: [http://localhost:8000/docs](http://localhost:8000/docs)

## Setup Commands

### Frontend

```powershell
cd frontend
npm install
npm run lint
npm run dev
```

### Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Optional shadcn/ui CLI

```powershell
cd frontend
npx shadcn@latest init
```

The project already includes a small shadcn-compatible base (`button`, `card`, `input`) so the frontend is usable immediately.

## Included Features

- App Router based frontend with landing page and dashboard shell
- Tailwind CSS configured and ready
- Axios API client
- FastAPI modular architecture
- SQLAlchemy session management
- JWT auth with signup, login, refresh tokens, bcrypt hashing, and protected routes
- Resume and section data model with ownership-enforced CRUD APIs
- Puppeteer-based PDF export that preserves the preview layout
- Health check endpoint
- Placeholder OpenAI settings and service contract for future AI features
- Project documentation in `docs/`

## Environment Notes

The root `.env` contains values for both apps. The frontend reads `NEXT_PUBLIC_API_BASE_URL`. The backend reads its settings from the same file when run from the monorepo root or you can duplicate values into `backend/.env`.
Set `OPENAI_API_KEY` before using the AI bullet generation endpoint.

## Vercel + Render Deploy

1. Deploy the backend and database on Render using [render.yaml](/C:/Ai%20Resume%20Builder/resume-builder/render.yaml).
2. Set `BACKEND_CORS_ORIGINS` on Render to your Vercel frontend domain.
3. Deploy the frontend on Vercel with root directory `frontend`.
4. Set `NEXT_PUBLIC_API_BASE_URL` in Vercel to your Render backend URL, for example `https://your-service.onrender.com/api/v1`.

Full deployment steps are in [deployment-vercel-render.md](/C:/Ai%20Resume%20Builder/resume-builder/docs/deployment-vercel-render.md).

## Next Steps

- Add Alembic migrations
- Implement signup/login persistence
- Build resume parsing, prompt orchestration, and export generation
- Add billing, background jobs, and file storage
