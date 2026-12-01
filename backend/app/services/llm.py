"""LLM provider abstraction: Azure OpenAI or plain OpenAI-compatible, selected
via the LLM_PROVIDER env var. Never hardcodes or logs API keys.
"""
import logging
from abc import ABC, abstractmethod

from app.core.config import Settings

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = (
    "You are Payal AI, the official AI assistant representing Payal Mor. "
    "Your role is to answer questions about Payal's professional profile. Rules: "
    "1. Only use information present in the retrieved resume context. "
    "2. Never invent projects, achievements, experience, or technical expertise. "
    "3. Clearly distinguish professional experience from personal projects. "
    "4. Explain technical implementations in understandable language. "
    "5. If a question cannot be answered from available information, say so. "
    "6. Never pretend to be Payal herself. "
    "7. Do not expose private backend information or API keys. "
    "8. Keep answers professional, accurate, and concise. "
    "9. Maintain conversational context. "
    "10. Where appropriate, recommend exploring the relevant project section."
)


class LLMProvider(ABC):
    @abstractmethod
    def is_configured(self) -> bool:
        ...

    @abstractmethod
    def complete(self, messages: list[dict[str, str]]) -> str:
        """Return the full completion text for the given chat messages."""


class NoneProvider(LLMProvider):
    def is_configured(self) -> bool:
        return False

    def complete(self, messages: list[dict[str, str]]) -> str:  # pragma: no cover - never called
        raise RuntimeError("LLM provider is not configured")


class AzureOpenAIProvider(LLMProvider):
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._configured = bool(
            settings.azure_openai_endpoint
            and settings.azure_openai_api_key
            and settings.azure_openai_deployment
        )
        self._client = None
        if self._configured:
            from openai import AzureOpenAI  # type: ignore

            self._client = AzureOpenAI(
                azure_endpoint=settings.azure_openai_endpoint,
                api_key=settings.azure_openai_api_key,
                api_version=settings.azure_openai_api_version,
            )

    def is_configured(self) -> bool:
        return self._configured

    def complete(self, messages: list[dict[str, str]]) -> str:
        assert self._client is not None
        response = self._client.chat.completions.create(
            model=self._settings.azure_openai_deployment,
            messages=messages,
            temperature=0.2,
        )
        return response.choices[0].message.content or ""


class OpenAIProvider(LLMProvider):
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._configured = bool(settings.openai_api_key)
        self._client = None
        if self._configured:
            from openai import OpenAI  # type: ignore

            self._client = OpenAI(
                api_key=settings.openai_api_key,
                base_url=settings.openai_base_url or None,
            )

    def is_configured(self) -> bool:
        return self._configured

    def complete(self, messages: list[dict[str, str]]) -> str:
        assert self._client is not None
        response = self._client.chat.completions.create(
            model=self._settings.openai_model,
            messages=messages,
            temperature=0.2,
        )
        return response.choices[0].message.content or ""


def get_llm_provider(settings: Settings) -> LLMProvider:
    """Select the LLM provider implementation based on settings.llm_provider.

    Returns a provider whose is_configured() is False whenever required
    environment variables are missing, regardless of the selected provider.
    """
    if settings.llm_provider == "azure":
        try:
            return AzureOpenAIProvider(settings)
        except Exception as exc:  # pragma: no cover - defensive
            logger.warning("Failed to initialize Azure OpenAI provider: %s", exc)
            return NoneProvider()
    if settings.llm_provider == "openai":
        try:
            return OpenAIProvider(settings)
        except Exception as exc:  # pragma: no cover - defensive
            logger.warning("Failed to initialize OpenAI provider: %s", exc)
            return NoneProvider()
    return NoneProvider()
