import os
from contextlib import asynccontextmanager
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from .lyzr_client import chat as lyzr_chat
from .models import (
    ChatRequest,
    ChatResponse,
    Citation,
    JournalCreate,
    JournalEntry,
    MoodCreate,
    MoodEntry,
)
from .storage import append_entry, list_entries

ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "http://localhost:3000")
REFUSAL_MARKER = "I don't have that in my knowledge base"


@asynccontextmanager
async def lifespan(_: FastAPI):
    yield


app = FastAPI(title="MindWell API", version="0.2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in ALLOWED_ORIGIN.split(",") if o.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/healthz")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest) -> ChatResponse:
    try:
        reply, citations = await lyzr_chat(req.client_id, req.message)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"agent error: {exc}") from exc
    return ChatResponse(
        reply=reply,
        citations=[Citation(**c) for c in citations],
        grounded=REFUSAL_MARKER not in reply,
    )


@app.post("/api/mood", response_model=list[MoodEntry])
async def add_mood(payload: MoodCreate) -> list[MoodEntry]:
    entry = MoodEntry(mood=payload.mood, score=payload.score, note=payload.note)
    try:
        rows = append_entry(payload.client_id, "mood", entry.model_dump(mode="json"))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return [MoodEntry(**r) for r in rows]


@app.get("/api/mood", response_model=list[MoodEntry])
async def get_mood(client_id: str = Query(..., min_length=8, max_length=64)) -> list[MoodEntry]:
    try:
        rows = list_entries(client_id, "mood")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return [MoodEntry(**r) for r in rows]


@app.post("/api/journal", response_model=list[JournalEntry])
async def add_journal(payload: JournalCreate) -> list[JournalEntry]:
    entry = JournalEntry(title=payload.title, body=payload.body)
    try:
        rows = append_entry(payload.client_id, "journal", entry.model_dump(mode="json"))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return [JournalEntry(**r) for r in rows]


@app.get("/api/journal", response_model=list[JournalEntry])
async def get_journal(
    client_id: str = Query(..., min_length=8, max_length=64),
) -> list[JournalEntry]:
    try:
        rows = list_entries(client_id, "journal")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return [JournalEntry(**r) for r in rows]
