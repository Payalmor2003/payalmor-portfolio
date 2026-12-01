"""Dataclasses / typed models shared across the RAG pipeline."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Chunk:
    """A single chunk of knowledge-base text, ready to embed and index."""

    chunk_id: str
    category: str
    item_id: str
    title: str
    text: str


@dataclass(frozen=True)
class RetrievedChunk:
    """A chunk returned from similarity search, with its relevance score."""

    chunk: Chunk
    score: float
