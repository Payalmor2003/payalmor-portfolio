"""POST /api/chat and /api/chat/stream - the RAG chat endpoints."""
import json
import logging

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from app.api.deps import get_llm_provider, get_rag_index, get_settings
from app.core.config import Settings
from app.rag.index import RagIndex
from app.schemas.chat import ChatRequest, ChatResponse, SourceChunk
from app.services.llm import LLMProvider
from app.services.rag_pipeline import answer_question

logger = logging.getLogger(__name__)

router = APIRouter()


def _to_llm_history(request: ChatRequest) -> list[dict[str, str]]:
    return [{"role": m.role, "content": m.content} for m in request.history]


def _to_sources(result_sources) -> list[SourceChunk]:
    return [
        SourceChunk(
            category=item.chunk.category,
            title=item.chunk.title,
            text=item.chunk.text,
            score=item.score,
        )
        for item in result_sources
    ]


@router.post("/api/chat", response_model=ChatResponse)
def chat(
    payload: ChatRequest,
    rag_index: RagIndex = Depends(get_rag_index),
    llm_provider: LLMProvider = Depends(get_llm_provider),
    settings: Settings = Depends(get_settings),
) -> ChatResponse:
    result = answer_question(
        rag_index=rag_index,
        llm_provider=llm_provider,
        message=payload.message,
        history=_to_llm_history(payload),
        top_k=settings.rag_top_k,
    )
    return ChatResponse(
        answer=result.answer,
        sources=_to_sources(result.sources),
        configured=result.configured,
    )


@router.post("/api/chat/stream")
def chat_stream(
    payload: ChatRequest,
    rag_index: RagIndex = Depends(get_rag_index),
    llm_provider: LLMProvider = Depends(get_llm_provider),
    settings: Settings = Depends(get_settings),
) -> StreamingResponse:
    result = answer_question(
        rag_index=rag_index,
        llm_provider=llm_provider,
        message=payload.message,
        history=_to_llm_history(payload),
        top_k=settings.rag_top_k,
    )

    def event_stream():
        sources_payload = [s.__dict__ for s in _to_sources(result.sources)]
        if not result.configured:
            # Degraded mode: stream the whole extractive message as a single chunk
            # so it is obviously not a token-by-token real model response.
            yield f"data: {json.dumps({'type': 'token', 'content': result.answer})}\n\n"
        else:
            # Simple word-level chunking of the full completion (provider SDK call
            # above is not itself streamed, but output is delivered incrementally).
            words = result.answer.split(" ")
            for i, word in enumerate(words):
                token = word if i == 0 else f" {word}"
                yield f"data: {json.dumps({'type': 'token', 'content': token})}\n\n"
        yield f"data: {json.dumps({'type': 'done', 'configured': result.configured, 'sources': sources_payload})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
