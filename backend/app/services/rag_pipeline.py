"""Orchestrates the full RAG pipeline for a chat turn:

User Question -> Semantic Retrieval -> Relevant Resume Context -> LLM -> Grounded Response
"""
from dataclasses import dataclass

from app.models.chunk import RetrievedChunk
from app.rag.index import RagIndex
from app.rag.retriever import retrieve
from app.services.llm import SYSTEM_PROMPT, LLMProvider

DEGRADED_MODE_PREFIX = "Payal AI's language model isn't configured yet."
MAX_DEGRADED_SNIPPET_CHARS = 220


@dataclass
class ChatResult:
    answer: str
    sources: list[RetrievedChunk]
    configured: bool


def _build_messages(
    message: str, history: list[dict[str, str]], retrieved: list[RetrievedChunk]
) -> list[dict[str, str]]:
    context_block = "\n\n".join(
        f"[{item.chunk.category} / {item.chunk.title}] {item.chunk.text}" for item in retrieved
    )
    messages: list[dict[str, str]] = [{"role": "system", "content": SYSTEM_PROMPT}]
    messages.extend(history)
    user_content = (
        f"Retrieved resume context:\n{context_block}\n\n"
        f"Question: {message}"
    )
    messages.append({"role": "user", "content": user_content})
    return messages


def _degraded_answer(retrieved: list[RetrievedChunk]) -> str:
    """Build a purely extractive, non-fabricated answer from retrieved chunks.

    This is explicitly NOT an LLM-generated sentence - it is a trimmed
    concatenation of retrieved source text, so callers can see it is a
    retrieval-only fallback and not a real model response.
    """
    if not retrieved:
        return (
            f"{DEGRADED_MODE_PREFIX} Additionally, no relevant resume context was found "
            "for this question."
        )

    snippets = []
    for item in retrieved[:3]:
        text = item.chunk.text.strip()
        if len(text) > MAX_DEGRADED_SNIPPET_CHARS:
            text = text[:MAX_DEGRADED_SNIPPET_CHARS].rsplit(" ", 1)[0] + "..."
        snippets.append(f"- ({item.chunk.title}) {text}")
    joined = "\n".join(snippets)
    return f"{DEGRADED_MODE_PREFIX} Based on the retrieved resume context:\n{joined}"


def answer_question(
    rag_index: RagIndex,
    llm_provider: LLMProvider,
    message: str,
    history: list[dict[str, str]] | None = None,
    top_k: int = 4,
) -> ChatResult:
    """Run retrieval, then either call the configured LLM or return a
    clearly-labeled degraded-mode extractive answer."""
    history = history or []
    retrieved = retrieve(rag_index, message, top_k=top_k)

    if not llm_provider.is_configured():
        return ChatResult(answer=_degraded_answer(retrieved), sources=retrieved, configured=False)

    messages = _build_messages(message, history, retrieved)
    answer = llm_provider.complete(messages)
    return ChatResult(answer=answer, sources=retrieved, configured=True)
