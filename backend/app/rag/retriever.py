"""Semantic Retrieval stage of the RAG pipeline.

Given a user query, embeds it with the same backend used to build the index
and performs a top-k similarity search against the FAISS index.
"""
from app.models.chunk import RetrievedChunk
from app.rag.index import RagIndex


def retrieve(rag_index: RagIndex, query: str, top_k: int = 4) -> list[RetrievedChunk]:
    """Return the top-k most relevant chunks for `query`, with similarity scores."""
    if rag_index.chunk_count == 0:
        return []

    query_embedding = rag_index.embedding_backend.encode([query])
    top_k = min(top_k, rag_index.chunk_count)
    scores, indices = rag_index.index.search(query_embedding, top_k)

    results: list[RetrievedChunk] = []
    for score, idx in zip(scores[0], indices[0]):
        if idx < 0:
            continue
        results.append(RetrievedChunk(chunk=rag_index.chunks[idx], score=float(score)))
    return results
