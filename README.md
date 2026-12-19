# CloudWise — Service-Model & Cost Advisor

## 1. Project Overview
- **Project Name:** CloudWise
- **Name / Roll Number:** SHIVAJI / 2500320101076
- **Problem Chosen:** Problem 2 — CloudWise
- **Summary:** Cloud service-model advisor, cost comparator, and 24-hour elasticity simulator on ABES Cloud.

## 2. System Parameters
All parameters live in `src/config/rateCard.ts`:
- Target utilisation: `70%` per instance
- Minimum instances: `1` at every hour
- Scale-up delay: `1 hour`
- Billing month: `720 hours` (30 days)
- Formula: `ceil(rps / (capacity * targetUtilization))` (note: PDF page 1 prints `+`, implemented as `/` per capacity-planning math)

## 3. Technical Architecture
- **Frontend:** Next.js App Router (Vercel Hobby) — managed hosting
- **Backend API:** Next.js Route Handlers (`/health`, `/api/estimate`, `/api/scenarios`) as serverless functions on Vercel
- **Database:** Neon Postgres / Supabase Postgres (`DATABASE_URL`) — local `.data/scenarios.json` fallback only for offline dev
- **Object Storage:** Not required

## 4. Proof of Zero Cost
- Vercel Hobby free tier
- Neon Postgres / Supabase Postgres free tier
- GitHub public repository (free)
- No credit/debit card entered; no paid plan started.

## 5. Scaling to 800 Users
If 800 students hit CloudWise concurrently, cold starts on serverless Postgres (`Neon`) or connection spikes are the first bottleneck. Vercel automatically scales serverless function instances horizontally, while Postgres connection pooling handles concurrent scenario reads/writes without losing state.

## 6. Setup and API
```bash
npm install
npm run dev
```
Environment variables (`.env.example`):
- `DATABASE_URL`
- `COMMIT_SHA`
- `ROLL_NO`
- `HF_API_TOKEN`

Endpoints:
- `GET /health`
- `POST /api/estimate`
- `GET /api/scenarios`
- `POST /api/scenarios`
- `GET /api/scenarios/[id]`

## 7. Important Links
- Live Demo: https://cloud-project-five-steel.vercel.app
- Health Check: https://cloud-project-five-steel.vercel.app/health
- GitHub Repo: https://github.com/shivajimishra12/cloud-project
- Demo Video: `[Add Unlisted YouTube/Drive URL]`

## 8. Declaration
This is my individual work completed within the 48-hour hackathon window, and I can explain every file. AI tools used: [list tools used and purpose].
