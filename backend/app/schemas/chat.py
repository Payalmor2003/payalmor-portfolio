"""Pydantic request/response schemas for the API."""
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class ChatMessage(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str = Field(..., min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: list[ChatMessage] = Field(default_factory=list)


class SourceChunk(BaseModel):
    category: str
    title: str
    text: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceChunk]
    configured: bool


class HealthResponse(BaseModel):
    status: Literal["ok"]
    llm_configured: bool
    llm_provider: str
    index_loaded: bool
    chunk_count: int


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    message: str = Field(..., min_length=1, max_length=5000)


class ContactResponse(BaseModel):
    success: bool


class ErrorResponse(BaseModel):
    error: str
    detail: str | None = None
