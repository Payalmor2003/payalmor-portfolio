"""GET /health - reports service, LLM, and retrieval index status."""
from fastapi import APIRouter, Depends

from app.api.deps import get_llm_provider, get_rag_index, get_settings
from app.core.config import Settings
from app.rag.index import RagIndex
from app.schemas.chat import HealthResponse
from app.services.llm import LLMProvider

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health(
    rag_index: RagIndex = Depends(get_rag_index),
    llm_provider: LLMProvider = Depends(get_llm_provider),
    settings: Settings = Depends(get_settings),
) -> HealthResponse:
    return HealthResponse(
        status="ok",
        llm_configured=llm_provider.is_configured(),
        llm_provider=settings.llm_provider,
        index_loaded=rag_index.chunk_count > 0,
        chunk_count=rag_index.chunk_count,
    )
