"""Shared runner for all agents: Gemini call -> JSON -> Pydantic validation -> retry -> DB cache."""
import hashlib
import json
import os
import time

from fastapi import HTTPException
from google import genai
from google.genai import types
from pydantic import BaseModel
from sqlalchemy.orm import Session

from models import AICache

_client = None

# Errors that usually fix themselves if we wait a little (Gemini busy / rate limit)
TRANSIENT = ("503", "429", "500", "UNAVAILABLE", "RESOURCE_EXHAUSTED",
             "overloaded", "high demand", "timed out", "timeout")


def _get_client():
    global _client
    if _client is None:
        _client = genai.Client(
            api_key=os.getenv("GEMINI_API_KEY"),
            http_options=types.HttpOptions(api_version="v1beta"),
        )
    return _client


def _is_transient(err: Exception) -> bool:
    msg = str(err)
    return any(t in msg for t in TRANSIENT)


def run_agent(db: Session, name: str, system: str, payload: dict,
              schema: type[BaseModel], mock: dict, validate=None) -> BaseModel:
    # Demo/UI-dev mode: no API call at all
    if os.getenv("AI_MOCK") == "1":
        return schema.model_validate(mock)

    key = hashlib.sha256((name + json.dumps(payload, sort_keys=True)).encode()).hexdigest()
    cached = db.get(AICache, key)
    if cached:
        return schema.model_validate(cached.value)

    primary = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    fallback = os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite")
    models = list(dict.fromkeys([m for m in [primary, fallback, "gemini-3.5-flash-lite", "gemini-3.5-flash"] if m]))

    last_err = None
    for model in models:                 # try the main model, then the lighter fallback
        for attempt in range(3):         # up to 3 tries per model
            try:
                resp = _get_client().models.generate_content(
                    model=model,
                    contents=json.dumps(payload),
                    config=types.GenerateContentConfig(
                        system_instruction=system,
                        response_mime_type="application/json",
                        response_schema=schema,
                        temperature=0.7,
                    ),
                )
                data = schema.model_validate_json(resp.text)
                if validate:
                    validate(data)  # raise ValueError -> retry
                db.merge(AICache(key=key, value=data.model_dump()))
                db.commit()
                return data
            except Exception as e:  # noqa: BLE001
                last_err = e
                if "404" in str(e) or "NOT_FOUND" in str(e):
                    break  # model unavailable for this key; try next model immediately
                if _is_transient(e):
                    time.sleep(2 * (attempt + 1))  # busy server: wait 2s, 4s, 6s
                # bad JSON / failed validation: retry straight away

    if last_err is not None and _is_transient(last_err):
        raise HTTPException(503, f"Gemini is busy right now. Please try again in a minute. ({name})")
    raise HTTPException(502, f"AI agent '{name}' failed: {last_err}")
