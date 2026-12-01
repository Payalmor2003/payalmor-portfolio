# Payal Mor — AI Engineer Portfolio

A production-quality, futuristic AI Engineer portfolio for Payal Mor, built as two
independent services:

- **`frontend/`** — Vite + React 19 + TypeScript + Tailwind CSS + Framer Motion +
  React Three Fiber portfolio site, including the "Ask Payal AI" chat widget and
  interactive AI Terminal.
- **`backend/`** — FastAPI service implementing a real retrieval-augmented-generation
  (RAG) pipeline over a structured resume knowledge base (chunking → embeddings →
  FAISS → retrieval → LLM), plus a contact-form endpoint.

See `frontend/README.md` and `backend/README.md` for stack details, project layout,
and environment variables specific to each service.

## Quick start (local development)

**Backend** (Python 3.11/3.12 — newer interpreters may lack `faiss-cpu`/`torch` wheels):

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

**Frontend** (Node 20+):

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Then open http://localhost:5173. The frontend expects the backend at
`http://localhost:8000` by default (`VITE_API_BASE_URL` in `frontend/.env`).

## Verifying it works

- `GET http://localhost:8000/health` → `{"status":"ok", "llm_configured":..., "index_loaded":true, ...}`
- Backend tests: `cd backend; .\.venv\Scripts\python.exe -m pytest -v`
- Frontend build: `cd frontend; npm run build`
- Open the site, click **Ask Payal AI** (floating button, bottom-right) and ask a
  question from the suggested chips.
- Try the **AI Terminal** section: type `help`, `projects`, `skills`, etc.

## Known, intentional gaps

These are not bugs — they follow the "never fabricate" requirement:

- **No LLM key configured by default.** Without `LLM_PROVIDER=azure` or `openai` and
  the matching credentials in `backend/.env`, the chat endpoint returns
  `configured: false` and an honest, clearly-labeled extractive answer built only
  from retrieved resume context — never a made-up response. Configure a provider in
  `backend/.env` (see `backend/README.md`) to enable full LLM-generated answers.
- **`frontend/public/resume.pdf` is a placeholder.** Replace it with the real resume
  PDF; the "Download Resume" button already links to it.
- **No LinkedIn URL.** `profile.linkedin` in `frontend/src/data/profile.ts` is
  intentionally empty until a real URL is provided — the button stays hidden
  until then.

## Deployment

Each service deploys independently:

- **Backend**: any ASGI host (e.g. a VM/container running `uvicorn app.main:app`,
  or a platform like Render/Fly/Azure App Service). Set the LLM provider env vars
  and `FRONTEND_ORIGIN` to your deployed frontend's exact origin for CORS.
- **Frontend**: static hosting (e.g. Vercel/Netlify/Azure Static Web Apps) after
  `npm run build`; set `VITE_API_BASE_URL` to the deployed backend's URL at build time.
