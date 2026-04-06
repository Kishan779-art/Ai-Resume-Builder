# Setup Guide

## Prerequisites

- Node.js 20+
- npm 10+
- Python 3.11+
- PostgreSQL 15+

## Monorepo Bootstrap

```powershell
Copy-Item .env.example .env
```

Create a PostgreSQL database:

```sql
CREATE DATABASE resume_builder;
```

## Frontend

```powershell
cd frontend
npm install
npm run dev
```

## Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Health Check

```bash
curl http://localhost:8000/api/v1/health
```

## Production Notes

- Set a strong `JWT_SECRET_KEY`
- Restrict `BACKEND_CORS_ORIGINS`
- Use managed PostgreSQL with SSL if required
- Put the frontend and backend behind a reverse proxy
- Add Alembic migrations before shipping

## Recommended Hosted Setup

- Deploy [frontend](/C:/Ai%20Resume%20Builder/resume-builder/frontend) to Vercel
- Deploy [backend](/C:/Ai%20Resume%20Builder/resume-builder/backend) to Render
- Provision PostgreSQL with Render

Deployment guide:

- [deployment-vercel-render.md](/C:/Ai%20Resume%20Builder/resume-builder/docs/deployment-vercel-render.md)
