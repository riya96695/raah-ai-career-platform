from agents.base import run_agent
from schemas import QuestionSet

SYSTEM = """You create skill-assessment quizzes for students targeting a technology role.
Input JSON has: role, and the student's profile (skills, year, starting_level, language).
Create exactly 8 multiple-choice questions covering the core skills of the role.
Rules:
- skill: short skill name (e.g. "Python", "Statistics"). Cover 4-5 different skills, 1-3 questions each.
- Exactly 4 options per question; answer_index is 0-3 and must be the single correct option.
- Mix difficulty. Match the student: starting_level "zero" gets mostly easy questions,
  "skilled" gets medium and hard.
- Questions must be unambiguous and technically correct. No trick questions.
- If language is "hinglish", write questions in simple Hinglish but keep technical terms in English.
- ids run 1..8.
Return only JSON matching the schema."""

MOCK = {"questions": [
    {"id": 1, "skill": "Python", "question": "Which of these creates a list in Python?",
     "options": ["{1, 2}", "[1, 2]", "(1, 2)", "<1, 2>"], "answer_index": 1, "difficulty": "easy"},
    {"id": 2, "skill": "Python", "question": "What does len([1, 2, 3]) return?",
     "options": ["2", "3", "4", "Error"], "answer_index": 1, "difficulty": "easy"},
    {"id": 3, "skill": "Statistics", "question": "What is the median of 1, 3, 5, 7, 100?",
     "options": ["5", "23.2", "7", "3"], "answer_index": 0, "difficulty": "medium"},
    {"id": 4, "skill": "Statistics", "question": "Standard deviation measures:",
     "options": ["Average value", "Spread of data", "Most frequent value", "Data size"],
     "answer_index": 1, "difficulty": "easy"},
    {"id": 5, "skill": "Machine Learning", "question": "Overfitting means the model:",
     "options": ["Performs badly on training data", "Performs well on training but badly on new data",
                 "Trains too fast", "Has too few features"], "answer_index": 1, "difficulty": "medium"},
    {"id": 6, "skill": "Machine Learning", "question": "Which is a supervised learning task?",
     "options": ["Clustering", "Spam classification", "Dimensionality reduction", "Anomaly grouping"],
     "answer_index": 1, "difficulty": "easy"},
    {"id": 7, "skill": "Linear Algebra", "question": "The dot product of [1,2] and [3,4] is:",
     "options": ["11", "10", "7", "14"], "answer_index": 0, "difficulty": "medium"},
    {"id": 8, "skill": "Linear Algebra", "question": "A matrix with shape (3,2) times (2,4) gives shape:",
     "options": ["(3,2)", "(2,4)", "(3,4)", "(4,3)"], "answer_index": 2, "difficulty": "hard"},
]}


def generate_questions(db, role: str, profile: dict):
    payload = {"role": role, "profile": profile}
    return run_agent(db, "assessor", SYSTEM, payload, QuestionSet, MOCK)


def level_for(pct: float) -> str:
    # Scoring is plain code (stable), not AI
    if pct < 0.4:
        return "beginner"
    if pct < 0.75:
        return "intermediate"
    return "advanced"


def evaluate(questions: list, answers: dict) -> dict:
    per_skill = {}
    for q in questions:
        s = per_skill.setdefault(q["skill"], {"correct": 0, "total": 0})
        s["total"] += 1
        if answers.get(q["id"]) == q["answer_index"]:
            s["correct"] += 1
    for s in per_skill.values():
        s["level"] = level_for(s["correct"] / s["total"])
    correct = sum(s["correct"] for s in per_skill.values())
    total = sum(s["total"] for s in per_skill.values())
    return {"score_percent": round(100 * correct / total) if total else 0, "skills": per_skill}
