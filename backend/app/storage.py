"""Pluggable JSON blob storage. Local FS for dev, GCS for prod.

Switch via STORAGE_BACKEND env var: "local" (default) or "gcs".
"""
import json
import os
import re
from pathlib import Path
from typing import Any

_BACKEND = os.environ.get("STORAGE_BACKEND", "local").lower()
_DATA_DIR = Path(os.environ.get("DATA_DIR", "./data")).resolve()
_GCS_BUCKET = os.environ.get("GCS_DATA_BUCKET", "")
_CLIENT_ID_RE = re.compile(r"^[A-Za-z0-9_-]{8,64}$")
_KINDS = {"mood", "journal"}


def _validate(client_id: str, kind: str) -> None:
    if not _CLIENT_ID_RE.match(client_id):
        raise ValueError("invalid client_id")
    if kind not in _KINDS:
        raise ValueError("invalid kind")


def _local_path(client_id: str, kind: str) -> Path:
    folder = _DATA_DIR / "clients" / client_id
    folder.mkdir(parents=True, exist_ok=True)
    return folder / f"{kind}.json"


def _gcs_blob(client_id: str, kind: str):
    from google.cloud import storage  # lazy import — only loaded if backend=gcs

    client = storage.Client()
    bucket = client.bucket(_GCS_BUCKET)
    return bucket.blob(f"clients/{client_id}/{kind}.json")


def list_entries(client_id: str, kind: str) -> list[dict[str, Any]]:
    _validate(client_id, kind)
    if _BACKEND == "gcs":
        if not _GCS_BUCKET:
            raise RuntimeError("GCS_DATA_BUCKET must be set when STORAGE_BACKEND=gcs")
        blob = _gcs_blob(client_id, kind)
        if not blob.exists():
            return []
        raw = blob.download_as_text()
    else:
        path = _local_path(client_id, kind)
        if not path.exists():
            return []
        raw = path.read_text(encoding="utf-8")
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return []
    return data if isinstance(data, list) else []


def append_entry(client_id: str, kind: str, entry: dict[str, Any]) -> list[dict[str, Any]]:
    _validate(client_id, kind)
    entries = list_entries(client_id, kind)
    entries.append(entry)
    payload = json.dumps(entries, default=str, indent=2)

    if _BACKEND == "gcs":
        _gcs_blob(client_id, kind).upload_from_string(payload, content_type="application/json")
    else:
        path = _local_path(client_id, kind)
        tmp = path.with_suffix(".json.tmp")
        tmp.write_text(payload, encoding="utf-8")
        tmp.replace(path)
    return entries
