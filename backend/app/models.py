from datetime import datetime, timezone
from typing import Literal, Optional
from pydantic import BaseModel, Field


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class ChatRequest(BaseModel):
    client_id: str = Field(..., min_length=8, max_length=64)
    message: str = Field(..., min_length=1, max_length=4000)


class Citation(BaseModel):
    source: str
    snippet: Optional[str] = None


class ChatResponse(BaseModel):
    reply: str
    citations: list[Citation] = []
    grounded: bool = True


class MoodEntry(BaseModel):
    mood: Literal["great", "good", "okay", "low", "bad"]
    score: int = Field(..., ge=1, le=5)
    note: Optional[str] = Field(None, max_length=500)
    created_at: datetime = Field(default_factory=_utcnow)


class MoodCreate(BaseModel):
    client_id: str = Field(..., min_length=8, max_length=64)
    mood: Literal["great", "good", "okay", "low", "bad"]
    score: int = Field(..., ge=1, le=5)
    note: Optional[str] = Field(None, max_length=500)


class JournalEntry(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    body: str = Field(..., min_length=1, max_length=10000)
    created_at: datetime = Field(default_factory=_utcnow)


class JournalCreate(BaseModel):
    client_id: str = Field(..., min_length=8, max_length=64)
    title: str = Field(..., min_length=1, max_length=120)
    body: str = Field(..., min_length=1, max_length=10000)
