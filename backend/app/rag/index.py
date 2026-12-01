"""FAISS Vector Index stage of the RAG pipeline.

Builds (or loads a cached) FAISS index from the knowledge-base chunk
embeddings. The cache is invalidated automatically if any knowledge-base
file changes (content hash) or the chunking/embedding config changes.
"""
import hashlib
import json
import logging
import pickle
from dataclasses import dataclass
from pathlib import Path

import faiss  # type: ignore
import numpy as np

from app.core.config import FAISS_INDEX_DIR, KNOWLEDGE_BASE_DIR
from app.models.chunk import Chunk
from app.rag.chunking import build_chunks
from app.rag.embeddings import EmbeddingBackend, load_embedding_backend

logger = logging.getLogger(__name__)

INDEX_FILE = "index.faiss"
META_FILE = "meta.pkl"
MANIFEST_FILE = "manifest.json"


def _knowledge_base_fingerprint(kb_dir: Path, chunk_size: int, overlap: int, embedding_backend_mode: str) -> str:
    """Hash of all knowledge-base file contents + chunking/embedding config.

    Used to detect when the on-disk FAISS index is stale and must be rebuilt
    (also invalidates the cache if the embedding backend mode changes, since
    that changes the vector space/dimension).
    """
    hasher = hashlib.sha256()
    for path in sorted(kb_dir.glob("*.json")):
        hasher.update(path.name.encode("utf-8"))
        hasher.update(path.read_bytes())
    hasher.update(f"chunk_size={chunk_size};overlap={overlap};embedding_backend={embedding_backend_mode}".encode("utf-8"))
    return hasher.hexdigest()


@dataclass
class RagIndex:
    """In-memory handle to the built FAISS index and its chunk metadata."""

    index: "faiss.Index"
    chunks: list[Chunk]
    embedding_backend: EmbeddingBackend
    fingerprint: str

    @property
    def chunk_count(self) -> int:
        return len(self.chunks)


def _build_fresh_index(
    kb_dir: Path, chunk_size: int, overlap: int, fingerprint: str, embedding_backend_mode: str
) -> RagIndex:
    chunks = build_chunks(kb_dir=kb_dir, chunk_size=chunk_size, overlap=overlap)
    texts = [chunk.text for chunk in chunks]

    backend = load_embedding_backend(embedding_backend_mode)
    backend.fit(texts)
    embeddings = backend.encode(texts)

    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)  # inner product on normalized vectors == cosine similarity
    index.add(embeddings)

    logger.info(
        "Built fresh FAISS index: %d chunks, dim=%d, backend=%s",
        len(chunks),
        dim,
        backend.name,
    )
    return RagIndex(index=index, chunks=chunks, embedding_backend=backend, fingerprint=fingerprint)


def _persist(rag_index: RagIndex, index_dir: Path) -> None:
    index_dir.mkdir(parents=True, exist_ok=True)
    faiss.write_index(rag_index.index, str(index_dir / INDEX_FILE))
    with (index_dir / META_FILE).open("wb") as fh:
        pickle.dump(
            {"chunks": rag_index.chunks, "embedding_backend": rag_index.embedding_backend},
            fh,
        )
    with (index_dir / MANIFEST_FILE).open("w", encoding="utf-8") as fh:
        json.dump({"fingerprint": rag_index.fingerprint}, fh)


def _load_cached(index_dir: Path, expected_fingerprint: str) -> RagIndex | None:
    manifest_path = index_dir / MANIFEST_FILE
    index_path = index_dir / INDEX_FILE
    meta_path = index_dir / META_FILE
    if not (manifest_path.exists() and index_path.exists() and meta_path.exists()):
        return None

    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        if manifest.get("fingerprint") != expected_fingerprint:
            return None
        index = faiss.read_index(str(index_path))
        with meta_path.open("rb") as fh:
            meta = pickle.load(fh)
        return RagIndex(
            index=index,
            chunks=meta["chunks"],
            embedding_backend=meta["embedding_backend"],
            fingerprint=expected_fingerprint,
        )
    except Exception as exc:  # pragma: no cover - defensive against corrupt cache
        logger.warning("Failed to load cached FAISS index (%s); rebuilding.", exc)
        return None


def build_or_load_index(
    kb_dir: Path = KNOWLEDGE_BASE_DIR,
    index_dir: Path = FAISS_INDEX_DIR,
    chunk_size: int = 400,
    overlap: int = 50,
    embedding_backend_mode: str = "auto",
) -> RagIndex:
    """Build the FAISS index once and persist it; reuse the cache when the
    knowledge base and config are unchanged (simple content-hash check)."""
    fingerprint = _knowledge_base_fingerprint(kb_dir, chunk_size, overlap, embedding_backend_mode)

    cached = _load_cached(index_dir, fingerprint)
    if cached is not None:
        logger.info("Loaded cached FAISS index (%d chunks).", cached.chunk_count)
        return cached

    rag_index = _build_fresh_index(kb_dir, chunk_size, overlap, fingerprint, embedding_backend_mode)
    _persist(rag_index, index_dir)
    return rag_index
