# Raah - AI-Powered Career Development Platform

> Know where you stand. Know what to do next.

Raah (Hindi for "path") takes a student from career confusion to a structured plan: it recommends career paths, tests current skills, finds the gaps, builds a week-by-week roadmap, suggests portfolio projects and tracks progress.

**Demo video:** (add your Google Drive link here)

## What a student can do

| Step | Page | What happens |
|------|------|--------------|
| 1 | Profile | Onboarding: education, year, starting level, skills, interests, goal, weekly hours, timeline, language (Hinglish or English) |
| 2 | Careers | AI recommends 3 career paths with a fit score, reason and first step |
| 3 | Skills quiz | AI writes an 8-question quiz for the chosen role. Scoring is plain code, so results are stable |
| 4 | Skill gap | AI compares required vs current level per skill. Readiness score and ranking are computed in code |
| 5 | Roadmap | AI builds a plan that fits the student's hours per week and timeline, with tasks, resources and a milestone per week |
| 6 | Projects | 4 portfolio projects ordered easiest to hardest, matched to the student's gaps |
| 7 | Progress | Tick tasks off, see hours, milestones, weekly completion chart and what is next. Retake the quiz and Raah offers a fresh roadmap |
| 8 | AI Mentor | Chat in Hinglish or English for concept help, project guidance, resume framing and mock interviews using your own profile and plan |
| 9 | Tech World Map | Zero-Knowledge Mode with plain-Hinglish role explainers, non-technical discovery quiz, and live 2-minute interactive Taste Tests |
| 10 | Opportunity Radar | Matches curated internships and hackathons against your verified skills, shows missing skills, and drafts tailored AI cover notes |
| 11 | Daily Tech Digest | Fetches RSS/release updates filtered by your role, flags breaking changes/deprecations, and links them to your roadmap |
| 12 | Smart Nudges | Inactivity-aware AI accountability reminders with In-App notifications and optional Telegram Bot integration |

## AI integration

- **Google Gemini API** (`gemini-2.5-flash` by default) powers five agents: career advisor, skill assessor, gap analyzer, roadmap planner and project recommender.
- Every agent returns **structured JSON validated with Pydantic**. Bad output is retried, and busy-server errors are retried with backoff.
- Results are cached in SQLite so repeated requests are fast and consistent.
- Numeric parts (quiz scoring, readiness percent, gap priority, progress) are deterministic code, not AI, so the platform is reliable.
- Set `AI_MOCK=1` in `backend/.env` to run with sample data and no API calls.

## Tech stack

- Backend: FastAPI, SQLAlchemy (SQLite), Pydantic, python-dotenv
- Frontend: React 19, React Router, Vite, Tailwind CSS 4, Recharts, Lucide Icons
- AI: Google Gemini API (`google-genai` SDK)

## Run it locally

Backend:
```bash
cd backend
python -m venv venv
venv\Scripts\activate            # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env           # macOS/Linux: cp .env.example .env, then add your GEMINI_API_KEY
uvicorn main:app --reload
```
API docs: http://localhost:8000/docs

Frontend (new terminal):
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Project structure

```
backend/
  main.py            API routes
  agents/            one file per AI agent + shared Gemini runner (base.py)
  schemas.py         request and AI-output schemas
  models.py, db.py   SQLite models
frontend/src/
  pages/             Welcome, Login, Dashboard, Profile, Careers, Quiz, Gap, Roadmap, Projects, Progress, Chat, Account
  components/        app shell (sidebar journey stepper) and shared UI primitives
  state.jsx          session state and data hooks
  api.js             all backend calls
```

## Third-party services

Google Gemini API, Google Fonts (Sora, Hind). No other external services.

**Live App:** https://raah-ai-career-platform.vercel.app  
**Demo video:** https://drive.google.com/file/d/1HYPpXgrSAyMnHxArpmarXMn_EYusOJ-1/view?usp=sharing
