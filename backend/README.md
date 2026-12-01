# Ask Payal AI — RAG Backend

A FastAPI backend implementing a real retrieval-augmented-generation (RAG)
pipeline over Payal Mor's resume knowledge base:

```
Structured Resume Data -> Document Processing -> Text Chunking ->
Embedding Generation -> FAISS Vector Index -> User Question ->
Semantic Retrieval -> Relevant Resume Context -> LLM -> Grounded Response
```

No facts are invented: the knowledge base in `app/knowledge_base/*.json` is
the single source of truth. If no LLM provider is configured, the chat
endpoints return `configured: false` with a clearly-labeled, purely
extractive answer built from the retrieved chunks — never a fabricated
"AI" response.

## Project layout

```
backend/
  app/
    api/            # FastAPI routers (health, chat, contact) + shared deps
    core/            # settings, logging, rate limiter
    knowledge_base/   # structured resume facts (JSON), the RAG corpus
    models/           # typed dataclasses (Chunk, RetrievedChunk)
    rag/             # chunking, embeddings, FAISS index, retriever
    schemas/          # Pydantic request/response models
    services/         # LLM provider abstraction, RAG orchestration, contact storage
    main.py           # FastAPI app, CORS, startup, error handlers
  data/              # generated at runtime: faiss_index/, contact_messages.jsonl
  tests/             # pytest suite
  requirements.txt
  .env.example
```

## Setup

Requires Python 3.11+ (tested with 3.12; faiss-cpu / torch wheels are not yet
published for very new interpreter versions such as 3.14, so prefer 3.11/3.12).

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env   # then edit .env as needed
```

## Running the server

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

The FAISS index is built once from `app/knowledge_base/*.json` and cached
under `data/faiss_index/`; it is automatically rebuilt if any knowledge-base
file changes (content hash check).

- `GET /health` — status, whether an LLM provider is configured, whether the
  FAISS index is loaded, and chunk count.
- `POST /api/chat` — `{message, history}` -> `{answer, sources, configured}`.
- `POST /api/chat/stream` — same input, Server-Sent Events streaming.
- `POST /api/contact` — `{name, email, message}` -> `{success}` (validated,
  rate-limited, appended to `data/contact_messages.jsonl`).

## Enabling a real LLM

Set these in `.env` (never commit real secrets):

**Azure OpenAI**
```
LLM_PROVIDER=azure
AZURE_OPENAI_ENDPOINT=https://<your-resource>.openai.azure.com
AZURE_OPENAI_API_KEY=<key>
AZURE_OPENAI_DEPLOYMENT=<deployment-name>
AZURE_OPENAI_API_VERSION=2024-08-01-preview
```

**OpenAI-compatible (OpenAI, Groq, etc.)**
```
LLM_PROVIDER=openai
OPENAI_API_KEY=<key>
OPENAI_BASE_URL=            # leave blank for api.openai.com, or set e.g. https://api.groq.com/openai/v1
OPENAI_MODEL=gpt-4o-mini
```

Leaving `LLM_PROVIDER=none` (or omitting required vars) keeps the backend in
degraded mode: retrieval still runs for real, but no answer is fabricated.

## Tests

```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

## Embedding backend

The backend prefers `sentence-transformers` (`all-MiniLM-L6-v2`) for real
local semantic embeddings (no API key required). If it fails to import/load,
it automatically falls back to a TF-IDF vectorizer (scikit-learn) so the
demo keeps running. Check which backend is active via the `embedding_backend`
field logged at startup, or by inspecting `data/faiss_index/manifest.json`.

## CORS

Allowed origins are controlled by `FRONTEND_ORIGIN` (comma-separated, exact
origins only — never `*` while `allow_credentials=True`).
