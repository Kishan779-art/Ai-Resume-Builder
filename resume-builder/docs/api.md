# API Overview

## Base URL

`/api/v1`

## Endpoints

### `GET /health`

Returns service status and environment metadata.

Example response:

```json
{
  "status": "ok",
  "service": "AI Resume Builder API",
  "environment": "development"
}
```

### `POST /auth/signup`

Creates a user, hashes the password with bcrypt, and returns access and refresh tokens.

### `POST /auth/login`

Authenticates an existing user and returns access and refresh tokens.

### `POST /auth/refresh`

Rotates the session by exchanging a valid refresh token for a fresh token pair.

### `GET /auth/me`

Returns the current authenticated user based on the bearer token.

### `GET /auth/protected`

Example protected route that requires a valid access token.

### `POST /resumes`

Creates a resume for the authenticated user, including optional structured sections.

### `GET /resumes`

Returns all resumes owned by the authenticated user.

### `GET /resumes/{resume_id}`

Returns a single resume and its sections. Ownership is enforced at the API layer.

### `PUT /resumes/{resume_id}`

Updates the resume title and section payloads.

### `DELETE /resumes/{resume_id}`

Deletes a resume and its related sections.

### `POST /ai/generate-bullets`

Generates 3 to 5 ATS-friendly experience bullets from a job title and description context for the authenticated user.

### `POST /ai/generate-summary`

Generates a concise professional summary from experience and skills context for the authenticated user.

### `POST /ai/analyze-resume`

Analyzes full resume data and returns an ATS-style score, strengths, weaknesses, suggestions, and missing keywords.

## OpenAI Integration Placeholder

`app/services/openai_service.py` provides the future integration boundary. It reads configuration and intentionally raises `NotImplementedError` until product requirements are finalized.
