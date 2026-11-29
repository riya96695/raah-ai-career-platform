"""Raah Mentor: free-form chat grounded in the student's own data (plain text, not JSON)."""
import json
import os
import time

from fastapi import HTTPException
from google.genai import types

from agents.base import _get_client, _is_transient

SYSTEM = """You are Raah Mentor, a friendly and honest AI career mentor for Indian engineering students.
You receive the student's context as JSON at the end. Use it to personalise every answer
(their level, target role, quiz results, roadmap progress).
Rules:
- Answer any question about careers, learning paths, tech concepts, projects, internships, hackathons,
  interviews or study planning.
- Reply in the student's language setting: "hinglish" means simple Hinglish (Hindi in Roman script mixed
  with English, technical terms in English); "english" means plain English.
- Be concise, usually under 150 words. Give concrete next steps, not generic motivation.
- Plain text only. No markdown symbols such as ** or #. For lists use short lines starting with "- ".
- Never invent links, salaries, job-market statistics or deadlines. If unsure, say so and suggest how to check.
- If the question is unrelated to careers, learning or tech, answer briefly and steer back.
- If the student sounds stressed or low, be kind first, then suggest one small step.
STUDENT CONTEXT:
"""


def reply(context: dict, history: list, message: str) -> str:
    if os.getenv("AI_MOCK") == "1":
        return "(demo mode) Main Raah Mentor hoon. Real Gemini on karne pe main tumhare profile ke hisaab se jawab dunga."
    contents = [types.Content(role="user" if m.role == "user" else "model", parts=[types.Part(text=m.content)])
                for m in history]
    contents.append(types.Content(role="user", parts=[types.Part(text=message)]))
    system = SYSTEM + json.dumps(context, ensure_ascii=False)
    primary = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    fallback = os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite")
    models = list(dict.fromkeys([m for m in [primary, fallback, "gemini-3.5-flash-lite", "gemini-3.5-flash"] if m]))
    last = None
    for model in models:
        for attempt in range(3):
            try:
                r = _get_client().models.generate_content(
                    model=model, contents=contents,
                    config=types.GenerateContentConfig(system_instruction=system, temperature=0.7,
                                                       max_output_tokens=1200))
                text = (r.text or "").strip()
                if text:
                    return text
                last = Exception("empty reply")
            except Exception as e:  # noqa: BLE001
                last = e
                if "404" in str(e) or "NOT_FOUND" in str(e):
                    break
                if _is_transient(e):
                    time.sleep(2 * (attempt + 1))
    if last is not None and _is_transient(last):
        raise HTTPException(503, "Mentor is busy right now. Please try again in a minute.")
    raise HTTPException(502, f"Mentor failed: {last}")
