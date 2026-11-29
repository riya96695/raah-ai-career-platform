import httpx

from agents.base import run_agent
from schemas import NudgeMessageOut

SYSTEM = """You are Nudge Writer for Raah, an AI accountability coach for students.
Input includes student name, target role, language ("hinglish" or "english"), days_inactive, completed/total tasks, and their next pending task.
Rules:
- Write a short, warm, motivating nudge (not scolding!).
- Reference their exact next pending task or role so it feels truly personal.
- Suggest a tiny 15–20 minute micro_task they can do today to restart momentum.
- If language is "hinglish", write natural, encouraging Hinglish (e.g. "Kal tumne Python loops shuru kiye the, aaj sirf 20 minute do").
Return only JSON matching NudgeMessageOut."""

MOCK_NUDGE = {
    "headline": "Bas 20 minute aaj — streak wapas shuru karo!",
    "message": "Hey! 3 din se roadmap par activity nahi dikhi. Koi baat nahi — ek chhota step aaj kaafi hai momentum wapas laane ke liye.",
    "micro_task": "Apne next pending task ke sirf pehle 20 minutes complete karo aur checkbox tick karo.",
}


def generate_nudge(db, ctx: dict) -> NudgeMessageOut:
    return run_agent(db, "nudge_writer", SYSTEM, ctx, NudgeMessageOut, MOCK_NUDGE)


def send_telegram_message(bot_token: str, chat_id: str, text: str) -> tuple[bool, str]:
    token = (bot_token or "").strip()
    cid = (chat_id or "").strip()
    if not token or not cid:
        return False, "Missing Telegram bot token or chat ID"
    try:
        r = httpx.post(
            f"https://api.telegram.org/bot{token}/sendMessage",
            json={"chat_id": cid, "text": text},
            timeout=6.0,
        )
        if r.status_code == 200 and r.json().get("ok"):
            return True, "Delivered to Telegram"
        return False, f"Telegram API returned {r.status_code}: {r.text[:160]}"
    except Exception as e:
        return False, f"Telegram request failed: {e}"
