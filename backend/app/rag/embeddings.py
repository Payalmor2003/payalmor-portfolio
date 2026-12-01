"""Embedding Generation stage of the RAG pipeline.

Prefers `sentence-transformers` (all-MiniLM-L6-v2) for real local semantic
embeddings with no API key required. Falls back to a TF-IDF vectorizer
(scikit-learn) if sentence-transformers / torch is unavailable in this
environment, so the demo always stays runnable.
"""
import logging
from abc import ABC, abstractmethod

import numpy as np

logger = logging.getLogger(__name__)

SENTENCE_TRANSFORMER_MODEL = "all-MiniLM-L6-v2"


class EmbeddingBackend(ABC):
    name: str

    @abstractmethod
    def fit(self, texts: list[str]) -> None:
        """Fit the embedding space on the corpus (no-op for pretrained models)."""

    @abstractmethod
    def encode(self, texts: list[str]) -> np.ndarray:
        """Return a (n_texts, dim) float32 array of L2-normalized embeddings."""

    @property
    @abstractmethod
    def dim(self) -> int:
        ...


class SentenceTransformerBackend(EmbeddingBackend):
    name = "sentence-transformers"

    def __init__(self, model_name: str = SENTENCE_TRANSFORMER_MODEL) -> None:
        from sentence_transformers import SentenceTransformer  # type: ignore

        self._model = SentenceTransformer(model_name)
        self._dim = self._model.get_sentence_embedding_dimension()

    def fit(self, texts: list[str]) -> None:
        return  # pretrained model, nothing to fit

    def encode(self, texts: list[str]) -> np.ndarray:
        embeddings = self._model.encode(
            texts,
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=False,
        )
        return embeddings.astype("float32")

    @property
    def dim(self) -> int:
        return self._dim


class TfidfBackend(EmbeddingBackend):
    """Fallback embedding space when sentence-transformers is unavailable."""

    name = "tfidf"

    def __init__(self, max_features: int = 2048) -> None:
        from sklearn.feature_extraction.text import TfidfVectorizer  # type: ignore

        self._vectorizer = TfidfVectorizer(max_features=max_features)
        self._dim = max_features
        self._fitted = False

    def fit(self, texts: list[str]) -> None:
        self._vectorizer.fit(texts)
        self._dim = len(self._vectorizer.vocabulary_)
        self._fitted = True

    def encode(self, texts: list[str]) -> np.ndarray:
        if not self._fitted:
            raise RuntimeError("TfidfBackend.fit() must be called before encode()")
        matrix = self._vectorizer.transform(texts).toarray().astype("float32")
        norms = np.linalg.norm(matrix, axis=1, keepdims=True)
        norms[norms == 0] = 1.0
        return matrix / norms

    @property
    def dim(self) -> int:
        return self._dim


def load_embedding_backend(mode: str = "auto") -> EmbeddingBackend:
    """Select the embedding backend.

    mode="tfidf" forces TF-IDF without ever importing torch/sentence-transformers
    (use on low-memory hosts, e.g. Render's free 512MB tier, where loading torch
    plus the model can exceed available RAM).
    mode="sentence-transformers" forces the real embedding model and raises if
    unavailable. mode="auto" (default) prefers sentence-transformers and falls
    back to TF-IDF on any import/load error.
    """
    if mode == "tfidf":
        logger.info("Using TF-IDF embedding backend (forced via EMBEDDING_BACKEND=tfidf)")
        return TfidfBackend()
    if mode == "sentence-transformers":
        backend = SentenceTransformerBackend()
        logger.info("Using sentence-transformers embedding backend (%s)", SENTENCE_TRANSFORMER_MODEL)
        return backend
    try:
        backend = SentenceTransformerBackend()
        logger.info("Using sentence-transformers embedding backend (%s)", SENTENCE_TRANSFORMER_MODEL)
        return backend
    except Exception as exc:  # pragma: no cover - exercised only when deps missing
        logger.warning(
            "sentence-transformers unavailable (%s); falling back to TF-IDF embeddings.",
            exc,
        )
        return TfidfBackend()
