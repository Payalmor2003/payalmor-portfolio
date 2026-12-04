"""Application configuration loaded from environment variables / .env file."""
from functools import lru_cache
from pathlib import Path
from typing import List, Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
KNOWLEDGE_BASE_DIR = BACKEND_DIR / "app" / "knowledge_base"
DATA_DIR = BACKEND_DIR / "data"
FAISS_INDEX_DIR = DATA_DIR / "faiss_index"
CONTACT_LOG_PATH = DATA_DIR / "contact_messages.jsonl"


class Settings(BaseSettings):
    """Central application settings.

    All secrets are read from environment variables / a local .env file and are
    never hardcoded or logged.
    """

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # LLM provider selection
    llm_provider: Literal["azure", "openai", "none"] = "none"

    # Azure OpenAI
    azure_openai_endpoint: str | None = None
    azure_openai_api_key: str | None = None
    azure_openai_deployment: str | None = None
    azure_openai_api_version: str = "2024-08-01-preview"

    # OpenAI-compatible
    openai_api_key: str | None = None
    openai_base_url: str | None = None
    openai_model: str = "gpt-4o-mini"

    # Embedding backend: "auto" (prefer sentence-transformers, fall back to
    # TF-IDF), "tfidf" (force TF-IDF, skips importing torch entirely - use on
    # low-memory hosts like Render's free tier), or "sentence-transformers"
    # (force, error if unavailable).
    embedding_backend: Literal["auto", "tfidf", "sentence-transformers"] = "auto"

    # CORS
    frontend_origin: str = "http://localhost:5173"

    # RAG tuning
    rag_top_k: int = 4
    rag_chunk_size: int = 400
    rag_chunk_overlap: int = 50

    # Contact form rate limiting
    contact_rate_limit_per_minute: int = 5

    # Contact form email notification (optional - falls back to file-only
    # storage if not configured). Uses Gmail SMTP with an App Password.
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_username: str | None = None
    smtp_password: str | None = None
    contact_notify_email: str | None = None

    @field_validator("llm_provider", mode="before")
    @classmethod
    def _normalize_provider(cls, value: str) -> str:
        if value is None:
            return "none"
        return str(value).strip().lower()

    @property
    def allowed_origins(self) -> List[str]:
        """Parse FRONTEND_ORIGIN as a comma-separated list of exact origins."""
        return [origin.strip() for origin in self.frontend_origin.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
