"""Thin HTTP client for Lyzr Agent Studio inference API."""
import json
import os
from typing import Any
import httpx

API_KEY = os.environ.get("LYZR_API_KEY", "")
AGENT_ID = os.environ.get("LYZR_AGENT_ID", "")
BASE_URL = os.environ.get("LYZR_BASE_URL", "https://agent-prod.studio.lyzr.ai")
DEFAULT_USER_ID = os.environ.get("LYZR_USER_ID", "anonymous@mindwell.local")

_TIMEOUT = httpx.Timeout(60.0, connect=10.0)


def _session_id(client_id: str) -> str:
    return f"{AGENT_ID}-{client_id}"


_FRIENDLY_KEYS = (
    "user_message",
    "user_response",
    "assistant_message",
    "recommended_action",
    "summary",
    "explanation",
    "advice",
    "content",
)


def _humanize(text: str) -> str:
    """If reply is JSON, pluck a friendly text field; else return as-is."""
    s = text.strip()
    if not (s.startswith("{") or s.startswith("[")):
        return s
    try:
        parsed = json.loads(s)
    except json.JSONDecodeError:
        return s

    def walk(node: Any) -> str | None:
        if isinstance(node, dict):
            for key in _FRIENDLY_KEYS:
                v = node.get(key)
                if isinstance(v, str) and v.strip():
                    return v.strip()
            for v in node.values():
                found = walk(v)
                if found:
                    return found
        elif isinstance(node, list):
            for item in node:
                found = walk(item)
                if found:
                    return found
        return None

    return walk(parsed) or s


def _extract_reply(data: Any) -> str:
    if isinstance(data, dict):
        for key in ("response", "message", "reply", "output", "answer", "text"):
            val = data.get(key)
            if isinstance(val, str) and val.strip():
                return _humanize(val)
        for v in data.values():
            if isinstance(v, str) and v.strip():
                return _humanize(v)
    if isinstance(data, str) and data.strip():
        return _humanize(data)
    return "I don't have that in my knowledge base. Please add a source PDF or link covering this topic."


async def chat(client_id: str, message: str) -> tuple[str, list[dict]]:
    if not API_KEY or not AGENT_ID:
        raise RuntimeError("LYZR_API_KEY and LYZR_AGENT_ID must be set in environment")

    payload = {
        "user_id": DEFAULT_USER_ID,
        "agent_id": AGENT_ID,
        "session_id": _session_id(client_id),
        "message": message,
    }
    headers = {"Content-Type": "application/json", "x-api-key": API_KEY}
    url = f"{BASE_URL.rstrip('/')}/v3/inference/chat/"

    async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
        resp = await client.post(url, json=payload, headers=headers)
        resp.raise_for_status()
        data = resp.json()

    reply = _extract_reply(data)

    citations: list[dict] = []
    if isinstance(data, dict):
        raw = data.get("citations") or data.get("sources") or data.get("references") or []
        if isinstance(raw, list):
            for item in raw:
                if isinstance(item, dict):
                    src = item.get("source") or item.get("title") or item.get("url") or "source"
                    citations.append({"source": str(src), "snippet": item.get("snippet")})
                elif isinstance(item, str):
                    citations.append({"source": item, "snippet": None})

    return reply, citations
