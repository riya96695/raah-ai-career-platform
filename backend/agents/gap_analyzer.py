from agents.base import run_agent
from schemas import GapAnalysis

LEVEL = {"none": 0, "beginner": 1, "intermediate": 2, "advanced": 3}
WEIGHT = {"high": 3, "medium": 2, "low": 1}

SYSTEM = """You are a skill-gap analyst for students targeting a technology role.
Input JSON: role, profile (education, year, self-reported skills, interests, starting_level, language)
and assessed_skills (skill -> correct/total/level) from a quiz the student took.
Do this:
1. List 8-10 skills an entry-level candidate needs for this role, core skills first.
   required_level = the level needed at entry: beginner, intermediate or advanced.
2. For each skill set current_level using ONLY the evidence given: assessed_skills is the most reliable;
   self-reported skills count as at most "beginner" or "intermediate" unless the quiz proves more;
   no evidence at all means "none". Match similar names (e.g. "ML Basics" = "Machine Learning").
3. evidence: one short sentence naming the evidence used (e.g. "Scored 2/2 on the Python quiz").
4. importance: high, medium or low for getting hired in this role.
5. summary: 2 sentences on where the student stands. biggest_gap: the single most important weak skill.
Be honest, never inflate levels. If language is "hinglish", write summary and evidence in simple Hinglish.
Return only JSON matching the schema."""

MOCK = {
    "skills": [
        {"skill": "Python", "required_level": "intermediate", "current_level": "advanced", "importance": "high", "evidence": "Scored full marks on the Python quiz."},
        {"skill": "Statistics", "required_level": "intermediate", "current_level": "intermediate", "importance": "high", "evidence": "Scored 1/2 on statistics questions."},
        {"skill": "Linear Algebra", "required_level": "intermediate", "current_level": "beginner", "importance": "high", "evidence": "Self-reported basic maths only."},
        {"skill": "Machine Learning", "required_level": "intermediate", "current_level": "beginner", "importance": "high", "evidence": "Quiz shows basic concepts only."},
        {"skill": "Data Analysis (Pandas)", "required_level": "intermediate", "current_level": "none", "importance": "high", "evidence": "No evidence in profile or quiz."},
        {"skill": "Deep Learning (PyTorch)", "required_level": "beginner", "current_level": "none", "importance": "medium", "evidence": "No evidence in profile or quiz."},
        {"skill": "SQL", "required_level": "beginner", "current_level": "none", "importance": "medium", "evidence": "No evidence in profile or quiz."},
        {"skill": "Git & GitHub", "required_level": "beginner", "current_level": "none", "importance": "medium", "evidence": "No evidence in profile or quiz."},
    ],
    "summary": "Your Python base is strong, but the maths and ML core are still early. Data handling and tooling are missing.",
    "biggest_gap": "Machine Learning",
}


def _validate(ga):
    if len(ga.skills) < 5:
        raise ValueError("need at least 5 skills")


def enrich(ga) -> dict:
    """Plain-code part: numeric gap, priority, readiness. Stable, no AI."""
    items, num, den = [], 0, 0
    for s in ga.skills:
        req, cur, w = LEVEL[s.required_level], LEVEL[s.current_level], WEIGHT[s.importance]
        gap = max(req - cur, 0)
        num += min(cur, req) * w
        den += req * w
        items.append({**s.model_dump(), "required_score": req, "current_score": cur,
                      "gap": gap, "status": "gap" if gap > 0 else "ready", "priority": gap * w})
    items.sort(key=lambda x: (-x["priority"], x["skill"]))
    return {"readiness_percent": round(100 * num / den) if den else 0,
            "summary": ga.summary, "biggest_gap": ga.biggest_gap, "skills": items}


def analyze(db, role: str, profile: dict, skill_levels: dict) -> dict:
    payload = {
        "role": role,
        "profile": {k: profile.get(k) for k in ("education", "year", "skills", "interests", "starting_level", "language")},
        "assessed_skills": skill_levels or {},
    }
    ga = run_agent(db, "gap_analyzer", SYSTEM, payload, GapAnalysis, MOCK, validate=_validate)
    return enrich(ga)
