# Payal Mor — AI/ML Engineer Portfolio (Frontend)

Premium, animated portfolio built with Vite + React 19 + TypeScript + Tailwind CSS,
Framer Motion, React Three Fiber, and a backend-powered "Ask Payal AI" chat widget.

## Stack

- Vite + React + TypeScript (strict)
- Tailwind CSS (custom design tokens in `tailwind.config.js`)
- Framer Motion for section reveals, timeline, and micro-interactions
- React Three Fiber + drei + three for the hero's interactive neural-network visual
  (lazy-loaded, with a CSS fallback for `prefers-reduced-motion`)
- lucide-react icons
- react-markdown + remark-gfm for chat message rendering

## Project structure

```
src/
  components/   shared UI (Navbar, Footer, buttons, hero visual, terminal, ...)
  sections/     page sections (Hero, About, Experience, Projects, Skills, AI Lab, ...)
  projects/     project-card UI pieces
  chatbot/      Ask Payal AI widget + API client (streaming + fallback)
  animations/   shared Framer Motion variants + Reveal wrapper
  data/         typed content modules (profile, experience, projects, skills, education, ...)
  hooks/        reusable hooks (reduced motion, active section, role cycler)
```

All resume/profile/project/skill/education content lives in `src/data/*.ts` as typed
modules — components consume this data rather than hardcoding copy.

## Getting started

```powershell
npm install
npm run dev      # starts the Vite dev server (default: http://localhost:5173)
npm run build    # type-checks (tsc -b) and builds for production into dist/
npm run preview  # serves the production build locally
npm run lint     # runs oxlint
```

## Environment variables

Copy `.env.example` to `.env` and adjust as needed:

```
VITE_API_BASE_URL=http://localhost:8000
```

This points the contact form (`POST /api/contact`) and the Ask Payal AI chat widget
(`POST /api/chat/stream` with a non-streaming `POST /api/chat` fallback) at the backend.
The frontend never fabricates chat responses — all answers come from that backend API.

## Known gaps / TODOs

- The backend (`/api/contact`, `/api/chat`, `/api/chat/stream`) is a separate service
  and is not included here; the frontend is coded defensively against it being
  unavailable (clear error states, graceful streaming → non-streaming fallback).
- `public/resume.pdf` is a placeholder PDF — replace it with the real resume.
- `profile.linkedin` in `src/data/profile.ts` is intentionally left empty; the
  LinkedIn button only renders once a real URL is provided there.
