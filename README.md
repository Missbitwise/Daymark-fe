# Daymark web

Daymark is a Next.js frontend for the existing Productivity API.

## Run locally

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` to the backend origin (for example `http://localhost:3000`).
2. Install dependencies with `npm install`.
3. Start the frontend with `npm run dev`.

The backend API must be running separately. Browser authentication uses HttpOnly cookies set by the API; the frontend sends requests with credentials and never reads or stores access or refresh tokens. The frontend calls routes under `/api`.
