# Vercel + Render Deployment

This project is designed to deploy with:

- `frontend/` on Vercel
- `backend/` on Render
- PostgreSQL on Render

This split fits the stack well:

- Vercel is the best fit for the Next.js frontend and App Router
- Render is the better fit for the long-running FastAPI backend and managed Postgres

## Architecture

- Vercel hosts the Next.js app from `frontend/`
- Render hosts the FastAPI app from `backend/`
- The Vercel app calls the Render API through server-side route handlers

## 1. Deploy the backend on Render

The repo includes [render.yaml](/C:/Ai%20Resume%20Builder/resume-builder/render.yaml), which defines:

- a Python web service named `resume-builder-api`
- a managed Postgres database named `resume-builder-db`

In Render:

1. Create a new Blueprint from this repository
2. Keep the root `render.yaml`
3. When prompted, set:
   - `BACKEND_CORS_ORIGINS`
   - `OPENAI_API_KEY` if you want AI features enabled

Use your Vercel production frontend URL for `BACKEND_CORS_ORIGINS`, for example:

```text
https://your-project.vercel.app
```

If you also want preview deployments to work, include both production and preview hosts as a comma-separated list:

```text
https://your-project.vercel.app,https://your-project-git-main-your-team.vercel.app
```

After deployment, copy the backend base URL:

```text
https://your-render-service.onrender.com/api/v1
```

## 2. Deploy the frontend on Vercel

In Vercel:

1. Import the same repository
2. Set the project root directory to `frontend`
3. Let Vercel detect Next.js automatically

Set this environment variable in Vercel:

```text
NEXT_PUBLIC_API_BASE_URL=https://your-render-service.onrender.com/api/v1
```

Add it to:

- Production
- Preview
- Development if desired

Then deploy.

## 3. Update Render CORS if needed

Once the Vercel production URL is known, confirm that `BACKEND_CORS_ORIGINS` on Render includes it exactly.

Example:

```text
https://resume-builder-app.vercel.app
```

## 4. Verify production

Check:

- frontend loads on Vercel
- backend health endpoint returns `ok`
- signup works
- login works
- dashboard loads resumes
- AI endpoints work if `OPENAI_API_KEY` is set

Backend health URL:

```text
https://your-render-service.onrender.com/api/v1/health
```

## Notes

- Render now defaults new Python services to `3.14.x`, so this repo pins Python `3.11.11` in [backend/.python-version](/C:/Ai%20Resume%20Builder/resume-builder/backend/.python-version) and in [render.yaml](/C:/Ai%20Resume%20Builder/resume-builder/render.yaml).
- The frontend stores auth tokens in secure `HttpOnly` cookies, so login continues to work across Vercel requests.
- The backend must stay publicly reachable by the Vercel app.
