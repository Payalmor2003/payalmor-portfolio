"""Shared FastAPI dependency accessors pulling singletons off app.state."""
from fastapi import Request

from app.core.config import Settings
from app.core.rate_limit import TokenBucketRateLimiter
from app.rag.index import RagIndex
from app.services.llm import LLMProvider


def get_rag_index(request: Request) -> RagIndex:
    return request.app.state.rag_index


def get_llm_provider(request: Request) -> LLMProvider:
    return request.app.state.llm_provider


def get_settings(request: Request) -> Settings:
    return request.app.state.settings


def get_contact_rate_limiter(request: Request) -> TokenBucketRateLimiter:
    return request.app.state.contact_rate_limiter
