import copy
import re
import os
from dotenv import load_dotenv

load_dotenv()

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import auth
import models
from agents import (
    assessor,
    career_advisor,
    explorer,
    gap_analyzer,
    mentor,
    news_curator,
    nudge_writer,
    opportunity_matcher,
    project_recommender,
    roadmap_planner,
)
from db import Base, SessionLocal, engine, get_db
from schemas import (
    ChatIn,
    ExplorerQuizIn,
    LoginIn,
    NudgeConfigIn,
    NudgeGenerateIn,
    OpportunityCoverIn,
    ProfileIn,
    SelectRoleIn,
    SignupIn,
    SubmitIn,
    TaskUpdateIn,
)

Base.metadata.create_all(engine)

app = FastAPI(title="Raah - AI Career Platform API")

PATH_UID = re.compile(
    r"^/api/(?:careers|assessment/start|gap|roadmap|projects|dashboard|profile|chat|explore/recommend|opportunities|digest|nudges)/(\d+)"
)


# Added BEFORE CORS so CORS stays outermost (401 responses still reach the browser)
@app.middleware("http")
async def require_login(request: Request, call_next):
    p = request.url.path
    if request.method == "OPTIONS" or not p.startswith("/api/") or p.startswith("/api/auth/") or p == "/api/explore/map":
        return await call_next(request)
    token = request.headers.get("authorization", "").removeprefix("Bearer ").strip()
    db = SessionLocal()
    try:
        row = db.get(models.AuthToken, token) if token else None
        uid = row.user_id if row else None
    finally:
        db.close()
    if uid is None:
        return JSONResponse({"detail": "Please log in again"}, status_code=401)
    m = PATH_UID.match(p)
    if m and int(m.group(1)) != uid:
        return JSONResponse({"detail": "This is not your data"}, status_code=403)
    request.state.user_id = uid
    return await call_next(request)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _user(db: Session, user_id: int) -> models.User:
    u = db.get(models.User, user_id)
    if not u:
        raise HTTPException(404, "User not found")
    return u


def _assessed_user(db: Session, user_id: int) -> models.User:
    u = _user(db, user_id)
    if not u.selected_role:
        raise HTTPException(400, "Select a career role first")
    if not u.skill_levels:
        raise HTTPException(400, "Complete the skill assessment first")
    return u


def _latest_roadmap(db: Session, user_id: int):
    return (db.query(models.RoadmapRecord).filter_by(user_id=user_id)
            .order_by(models.RoadmapRecord.id.desc()).first())


@app.get("/health")
def health():
    return {"status": "ok", "ai_mock": os.getenv("AI_MOCK") == "1"}


# 0. Accounts (email + password)
def _session(db: Session, u: models.User):
    token = auth.new_token()
    db.add(models.AuthToken(token=token, user_id=u.id))
    db.commit()
    return {"token": token, "user_id": u.id, "name": u.name}


@app.post("/api/auth/signup")
def signup(b: SignupIn, db: Session = Depends(get_db)):
    email = b.email.strip().lower()
    if not auth.EMAIL_RE.match(email):
        raise HTTPException(400, "Enter a valid email address")
    if len(b.password) < 6:
        raise HTTPException(400, "Password must be at least 6 characters")
    if db.query(models.Account).filter_by(email=email).first():
        raise HTTPException(409, "This email is already registered. Log in instead.")
    u = models.User(name=b.name.strip() or "Student", profile=None)
    db.add(u)
    db.flush()
    db.add(models.Account(email=email, password_hash=auth.hash_password(b.password), user_id=u.id))
    return _session(db, u)


@app.post("/api/auth/login")
def login(b: LoginIn, db: Session = Depends(get_db)):
    acc = db.query(models.Account).filter_by(email=b.email.strip().lower()).first()
    if not acc or not auth.verify_password(b.password, acc.password_hash):
        raise HTTPException(401, "Wrong email or password")
    return _session(db, _user(db, acc.user_id))


@app.get("/api/me")
def me(request: Request, db: Session = Depends(get_db)):
    u = _user(db, request.state.user_id)
    acc = db.query(models.Account).filter_by(user_id=u.id).first()
    return {"user_id": u.id, "name": u.name, "email": acc.email if acc else None, "profile": u.profile,
            "selected_role": u.selected_role, "has_assessment": bool(u.skill_levels),
            "has_roadmap": _latest_roadmap(db, u.id) is not None}


# 1. Onboarding
@app.put("/api/profile/{user_id}")
def save_profile(user_id: int, p: ProfileIn, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    u.profile = p.model_dump()
    u.name = p.name
    db.commit()
    return {"ok": True}


# 2. Career exploration
@app.post("/api/careers/{user_id}")
def explore_careers(user_id: int, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    return career_advisor.advise(db, u.profile)


@app.post("/api/careers/{user_id}/select")
def select_role(user_id: int, body: SelectRoleIn, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    u.selected_role = body.role
    db.commit()
    return {"selected_role": u.selected_role}


# 3. Skill assessment
@app.post("/api/assessment/start/{user_id}")
def start_assessment(user_id: int, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    if not u.selected_role:
        raise HTTPException(400, "Select a career role first")
    qs = assessor.generate_questions(db, u.selected_role, u.profile)
    a = models.Assessment(user_id=u.id, role=u.selected_role,
                          questions=[q.model_dump() for q in qs.questions])
    db.add(a)
    db.commit()
    public = [{k: v for k, v in q.items() if k != "answer_index"} for q in a.questions]  # no answers to client
    return {"assessment_id": a.id, "role": a.role, "questions": public}


@app.post("/api/assessment/submit")
def submit_assessment(body: SubmitIn, request: Request, db: Session = Depends(get_db)):
    a = db.get(models.Assessment, body.assessment_id)
    if not a or a.user_id != request.state.user_id:
        raise HTTPException(404, "Assessment not found")
    result = assessor.evaluate(a.questions, body.answers)
    a.result = result
    u = _user(db, a.user_id)
    u.skill_levels = result["skills"]
    db.commit()
    return result


# 4. Skill gap analysis
@app.post("/api/gap/{user_id}")
def skill_gap(user_id: int, db: Session = Depends(get_db)):
    u = _assessed_user(db, user_id)
    return {"role": u.selected_role, **gap_analyzer.analyze(db, u.selected_role, u.profile, u.skill_levels)}


# 5. Personalised roadmap
@app.post("/api/roadmap/{user_id}")
def create_roadmap(user_id: int, db: Session = Depends(get_db)):
    u = _assessed_user(db, user_id)
    gap = gap_analyzer.analyze(db, u.selected_role, u.profile, u.skill_levels)
    data = roadmap_planner.generate(db, u.selected_role, u.profile, gap)
    r = models.RoadmapRecord(user_id=u.id, role=u.selected_role, data=data)
    db.add(r)
    db.commit()
    return {"roadmap_id": r.id, "role": r.role, **r.data}


@app.get("/api/roadmap/{user_id}")
def get_roadmap(user_id: int, db: Session = Depends(get_db)):
    r = _latest_roadmap(db, user_id)
    if not r:
        raise HTTPException(404, "No roadmap yet")
    return {"roadmap_id": r.id, "role": r.role, **r.data}


# 6. Project recommendations
@app.post("/api/projects/{user_id}")
def project_ideas(user_id: int, db: Session = Depends(get_db)):
    u = _assessed_user(db, user_id)
    gap = gap_analyzer.analyze(db, u.selected_role, u.profile, u.skill_levels)
    return project_recommender.recommend(db, u.selected_role, u.profile, gap)


# 7. Progress tracking
@app.post("/api/roadmap/{user_id}/tasks/{task_id}")
def update_task(user_id: int, task_id: str, body: TaskUpdateIn, db: Session = Depends(get_db)):
    r = _latest_roadmap(db, user_id)
    if not r:
        raise HTTPException(404, "No roadmap yet")
    data = copy.deepcopy(r.data)
    for w in data["weeks"]:
        for t in w["tasks"]:
            if t["id"] == task_id:
                t["done"] = body.done
                r.data = data
                db.commit()
                return {"task_id": task_id, "done": body.done}
    raise HTTPException(404, "Task not found")


@app.get("/api/dashboard/{user_id}")
def dashboard(user_id: int, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    r = _latest_roadmap(db, user_id)
    if not r:
        raise HTTPException(404, "No roadmap yet")
    tasks = [(w["week"], t) for w in r.data["weeks"] for t in w["tasks"]]
    done = [t for _, t in tasks if t["done"]]
    total_h = sum(t["hours"] for _, t in tasks)
    done_h = sum(t["hours"] for t in done)
    weeks = []
    for w in r.data["weeks"]:
        d = sum(1 for t in w["tasks"] if t["done"])
        weeks.append({"week": w["week"], "focus": w["focus"], "milestone": w["milestone"],
                      "done": d, "total": len(w["tasks"]), "milestone_reached": d == len(w["tasks"])})
    return {
        "name": u.name, "role": r.role,
        "tasks_done": len(done), "tasks_total": len(tasks),
        "progress_percent": round(100 * len(done) / len(tasks)) if tasks else 0,
        "hours_done": round(done_h, 1), "hours_total": round(total_h, 1),
        "milestones_reached": sum(1 for w in weeks if w["milestone_reached"]),
        "weeks": weeks,
        "next_tasks": [{"week": wk, **{k: t[k] for k in ("id", "title", "type", "hours")}}
                       for wk, t in tasks if not t["done"]][:3],
    }


# 8. AI mentor chat
def _mentor_context(db: Session, u: models.User) -> dict:
    ctx = {"name": u.name, "profile": u.profile, "target_role": u.selected_role,
           "quiz_skill_levels": {k: v.get("level") for k, v in (u.skill_levels or {}).items()}}
    r = _latest_roadmap(db, u.id)
    if r:
        tasks = [t for w in r.data["weeks"] for t in w["tasks"]]
        ctx["roadmap"] = {"weeks": len(r.data["weeks"]), "tasks_done": sum(1 for t in tasks if t["done"]),
                          "tasks_total": len(tasks),
                          "next_tasks": [t["title"] for t in tasks if not t["done"]][:3]}
    return ctx


def _recent_chat(db: Session, user_id: int, n: int):
    rows = (db.query(models.ChatMessage).filter_by(user_id=user_id)
            .order_by(models.ChatMessage.id.desc()).limit(n).all())
    return list(reversed(rows))


def _msg(m) -> dict:
    return {"id": m.id, "role": m.role, "content": m.content}


@app.get("/api/chat/{user_id}")
def chat_history(user_id: int, db: Session = Depends(get_db)):
    _user(db, user_id)
    return {"messages": [_msg(m) for m in _recent_chat(db, user_id, 50)]}


@app.post("/api/chat/{user_id}")
def chat_send(user_id: int, body: ChatIn, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    text = mentor.reply(_mentor_context(db, u), _recent_chat(db, user_id, 10), body.message.strip())
    db.add(models.ChatMessage(user_id=user_id, role="user", content=body.message.strip()))
    a = models.ChatMessage(user_id=user_id, role="assistant", content=text)
    db.add(a)
    db.commit()
    return {"reply": _msg(a)}


@app.delete("/api/chat/{user_id}")
def chat_clear(user_id: int, db: Session = Depends(get_db)):
    _user(db, user_id)
    db.query(models.ChatMessage).filter_by(user_id=user_id).delete()
    db.commit()
    return {"ok": True}


# 9. Zero-Knowledge Mode: Tech World Map + Interest Discovery
@app.get("/api/explore/map")
def explore_map():
    return {"domains": explorer.TECH_WORLD_MAP}


@app.post("/api/explore/recommend/{user_id}")
def explore_recommend(user_id: int, body: ExplorerQuizIn, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    lang = (u.profile or {}).get("language", "hinglish")
    return explorer.recommend_worlds(db, body.model_dump(), lang)


# 10. Opportunity Radar (Internships & Hackathons + Assisted Cover Note)
@app.get("/api/opportunities/{user_id}")
def opportunities_list(user_id: int, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    return opportunity_matcher.match_opportunities(u.profile, u.selected_role, u.skill_levels)


@app.post("/api/opportunities/{user_id}/cover")
def opportunities_cover(user_id: int, body: OpportunityCoverIn, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    opp = next((x for x in opportunity_matcher.LISTINGS if x["id"] == body.opportunity_id), None)
    if not opp:
        raise HTTPException(404, "Opportunity not found")
    return opportunity_matcher.draft_cover(db, u.profile, u.selected_role, u.skill_levels, opp)


# 11. Daily Tech Digest (Real RSS/Release-Aware + Breaking Change Alerts)
@app.post("/api/digest/{user_id}")
def tech_digest(user_id: int, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    lang = (u.profile or {}).get("language", "hinglish")
    roadmap_skills = []
    r = _latest_roadmap(db, u.id)
    if r:
        for w in r.data.get("weeks", []):
            roadmap_skills.extend(w.get("skills", []))
    if not roadmap_skills and u.profile:
        roadmap_skills = u.profile.get("skills", [])
    return news_curator.curate_digest(db, u.selected_role, list(dict.fromkeys(roadmap_skills)), lang)


# 12. Smart Nudges & Automation (In-App + Telegram Bot)
def _nudge_cfg(db: Session, user_id: int) -> models.NudgeConfig:
    cfg = db.get(models.NudgeConfig, user_id)
    if not cfg:
        cfg = models.NudgeConfig(user_id=user_id, enabled=True, channel="in_app", inactivity_days_threshold=3)
        db.add(cfg)
        db.commit()
        db.refresh(cfg)
    return cfg


@app.get("/api/nudges/{user_id}")
def nudges_get(user_id: int, db: Session = Depends(get_db)):
    _user(db, user_id)
    cfg = _nudge_cfg(db, user_id)
    logs = (
        db.query(models.NudgeLog)
        .filter_by(user_id=user_id)
        .order_by(models.NudgeLog.id.desc())
        .limit(15)
        .all()
    )
    return {
        "config": {
            "enabled": cfg.enabled,
            "channel": cfg.channel,
            "telegram_bot_token": cfg.telegram_bot_token or "",
            "telegram_chat_id": cfg.telegram_chat_id or "",
            "inactivity_days_threshold": cfg.inactivity_days_threshold,
        },
        "logs": [
            {
                "id": l.id,
                "channel": l.channel,
                "message": l.message,
                "delivered": l.delivered,
                "status_note": l.status_note,
                "created_at": l.created_at.isoformat() if l.created_at else None,
            }
            for l in logs
        ],
    }


@app.put("/api/nudges/{user_id}/config")
def nudges_save_config(user_id: int, body: NudgeConfigIn, db: Session = Depends(get_db)):
    _user(db, user_id)
    cfg = _nudge_cfg(db, user_id)
    cfg.enabled = body.enabled
    cfg.channel = body.channel
    cfg.telegram_bot_token = (body.telegram_bot_token or "").strip() or None
    cfg.telegram_chat_id = (body.telegram_chat_id or "").strip() or None
    cfg.inactivity_days_threshold = body.inactivity_days_threshold
    db.commit()
    return {"ok": True}


@app.post("/api/nudges/{user_id}/generate")
def nudges_generate(user_id: int, body: NudgeGenerateIn, db: Session = Depends(get_db)):
    u = _user(db, user_id)
    cfg = _nudge_cfg(db, user_id)
    lang = (u.profile or {}).get("language", "hinglish")
    r = _latest_roadmap(db, u.id)
    pending = []
    done_cnt = 0
    total_cnt = 0
    if r:
        all_tasks = [t for w in r.data.get("weeks", []) for t in w.get("tasks", [])]
        total_cnt = len(all_tasks)
        done_cnt = sum(1 for t in all_tasks if t.get("done"))
        pending = [t.get("title") for t in all_tasks if not t.get("done")][:3]

    ctx = {
        "name": u.name,
        "target_role": u.selected_role or "Tech Explorer",
        "language": lang,
        "days_inactive": body.days_inactive,
        "tasks_done": done_cnt,
        "tasks_total": total_cnt,
        "next_pending_tasks": pending or ["Explore Tech World Map & pick a starter path"],
    }
    nudge = nudge_writer.generate_nudge(db, ctx)
    full_text = f"{nudge.headline}\n\n{nudge.message}\n\n20-min action: {nudge.micro_task}"

    channel = "in_app"
    delivered = True
    note = "Triggered in Raah"
    if body.send_telegram or (cfg.channel == "telegram" and cfg.telegram_bot_token and cfg.telegram_chat_id):
        channel = "telegram"
        delivered, note = nudge_writer.send_telegram_message(
            cfg.telegram_bot_token or "", cfg.telegram_chat_id or "", full_text
        )

    log = models.NudgeLog(
        user_id=user_id,
        channel=channel,
        message=full_text,
        delivered=delivered,
        status_note=note,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return {
        "nudge": nudge.model_dump(),
        "log": {
            "id": log.id,
            "channel": log.channel,
            "message": log.message,
            "delivered": log.delivered,
            "status_note": log.status_note,
            "created_at": log.created_at.isoformat() if log.created_at else None,
        },
    }
