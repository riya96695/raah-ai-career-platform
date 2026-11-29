from agents.base import run_agent
from schemas import RoadmapPlan

SYSTEM = """You are a learning-roadmap planner for a student targeting a technology role.
Input JSON: role, profile (starting_level, hours_per_week, timeline_weeks, language),
gaps (skills to learn, most important first, with required_level and current_level) and strengths.
Build a week-by-week plan:
- Produce EXACTLY timeline_weeks weeks, numbered 1..timeline_weeks.
- Each week's task hours should add up to about hours_per_week. 2-4 tasks per week.
- Order by priority and prerequisites (fundamentals before advanced). Skip or only briefly revise strengths.
- Task type: learn, practice, project or review. Every task has a concrete title (what exactly to do),
  hours, a resource and a "why" (one line on why it matters for this role).
- resource: name a well-known free resource or official documentation by NAME (e.g. "Official PyTorch beginner tutorials").
  NEVER invent URLs.
- milestone: a checkable outcome for that week (e.g. "Train and evaluate a simple classifier").
- The last 2 weeks: an end-to-end portfolio project with a clear README, plus interview preparation.
- starting_level "zero": start from absolute basics, gentle pace, short tasks.
- If language is "hinglish", write all text in simple Hinglish but keep technical terms in English.
- summary: 2 sentences explaining the plan's logic for THIS student.
Return only JSON matching the schema."""


def _mock(weeks: int, hours: float) -> dict:
    return {"summary": "Sample roadmap (mock mode).", "weeks": [
        {"week": i, "focus": f"Focus block for week {i}", "skills": ["Python"],
         "tasks": [
             {"title": f"Study core concept #{i}", "type": "learn", "hours": round(hours * 0.6, 1),
              "resource": "Official documentation", "why": "Builds the foundation for this role."},
             {"title": f"Practice exercises #{i}", "type": "practice", "hours": round(hours * 0.4, 1),
              "resource": "Practice problems", "why": "Turns theory into skill."}],
         "milestone": f"Week {i} checkpoint completed"} for i in range(1, weeks + 1)]}


def _validator(weeks: int):
    def check(plan):
        if [w.week for w in plan.weeks] != list(range(1, weeks + 1)):
            raise ValueError(f"expected exactly {weeks} weeks numbered 1..{weeks}")
        if any(not w.tasks for w in plan.weeks):
            raise ValueError("every week needs tasks")
    return check


def generate(db, role: str, profile: dict, gap: dict) -> dict:
    weeks = profile.get("timeline_weeks", 12)
    hours = profile.get("hours_per_week", 10)
    payload = {
        "role": role,
        "profile": {"starting_level": profile.get("starting_level"), "hours_per_week": hours,
                    "timeline_weeks": weeks, "language": profile.get("language")},
        "gaps": [{k: s[k] for k in ("skill", "required_level", "current_level", "importance")}
                 for s in gap["skills"] if s["gap"] > 0],
        "strengths": [s["skill"] for s in gap["skills"] if s["gap"] == 0],
    }
    plan = run_agent(db, "roadmap_planner", SYSTEM, payload, RoadmapPlan, _mock(weeks, hours),
                     validate=_validator(weeks))
    data = plan.model_dump()
    for w in data["weeks"]:  # ids + progress flag are added in code
        for i, t in enumerate(w["tasks"], 1):
            t["id"] = f"w{w['week']}-t{i}"
            t["done"] = False
    return data
