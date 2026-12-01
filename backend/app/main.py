"""FastAPI application entrypoint for the Ask Payal AI RAG backend."""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api import chat, contact, health
from app.core.config import get_settings
from app.core.logging import configure_logging
from app.core.rate_limit import TokenBucketRateLimiter
from app.rag.index import build_or_load_index
from app.services.llm import get_llm_provider

configure_logging()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    app.state.settings = settings

    logger.info("Building/loading FAISS index from knowledge base...")
    app.state.rag_index = build_or_load_index(
        chunk_size=settings.rag_chunk_size,
        overlap=settings.rag_chunk_overlap,
        embedding_backend_mode=settings.embedding_backend,
    )
    logger.info(
        "RAG index ready: %d chunks (embedding backend: %s)",
        app.state.rag_index.chunk_count,
        app.state.rag_index.embedding_backend.name,
    )

    app.state.llm_provider = get_llm_provider(settings)
    logger.info(
        "LLM provider=%s configured=%s",
        settings.llm_provider,
        app.state.llm_provider.is_configured(),
    )

    app.state.contact_rate_limiter = TokenBucketRateLimiter(
        capacity=settings.contact_rate_limit_per_minute,
        refill_per_minute=settings.contact_rate_limit_per_minute,
    )

    yield  # application runs here


app = FastAPI(
    title="Ask Payal AI - RAG Backend",
    description="Retrieval-augmented chatbot backend over Payal Mor's resume knowledge base.",
    version="1.0.0",
    lifespan=lifespan,
)

_settings_at_import = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=_settings_at_import.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"error": "http_error", "detail": exc.detail})


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"error": "validation_error", "detail": exc.errors()},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error processing %s %s", request.method, request.url.path)
    return JSONResponse(status_code=500, content={"error": "internal_error", "detail": "An unexpected error occurred."})


app.include_router(health.router)
app.include_router(chat.router)
app.include_router(contact.router)
