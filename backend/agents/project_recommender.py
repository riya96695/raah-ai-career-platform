from agents.base import run_agent
from schemas import ProjectSet

SYSTEM = """You recommend portfolio projects to a student targeting a technology role.
Input JSON: role, readiness_percent, gaps (weak skills, most important first), strengths, language, starting_level.
Recommend exactly 4 projects ordered from easiest to hardest.
- Each project must practise at least one of the student's gap skills; the first project must be doable
  at the student's CURRENT level. Do not recommend projects far above their level.
- Projects must be realistic for a student to finish alone (estimated_hours 6-40) and look good on GitHub.
- deliverables: 3-4 concrete outputs (e.g. "GitHub repo with README", "Trained model with accuracy report").
- stretch_goal: one optional extension for after the basics work.
- If language is "hinglish", write in simple Hinglish but keep technical terms in English.
Return only JSON matching the schema."""

MOCK = {"projects": [
    {"title": "House Price Predictor", "description": "Clean a public housing dataset and train a regression model.",
     "difficulty": "beginner", "skills_practised": ["Python", "Data Analysis (Pandas)", "Machine Learning"],
     "estimated_hours": 10, "deliverables": ["GitHub repo with README", "Jupyter notebook", "Model accuracy report"],
     "stretch_goal": "Wrap the model in a small FastAPI endpoint."},
    {"title": "Spam Message Classifier", "description": "Classify SMS messages with basic NLP features.",
     "difficulty": "beginner", "skills_practised": ["Machine Learning", "Statistics"],
     "estimated_hours": 12, "deliverables": ["Trained classifier", "Confusion matrix", "README"],
     "stretch_goal": "Compare 3 different models."},
    {"title": "Image Classifier with PyTorch", "description": "Train a small CNN on a public image dataset.",
     "difficulty": "intermediate", "skills_practised": ["Deep Learning (PyTorch)", "Linear Algebra"],
     "estimated_hours": 20, "deliverables": ["Training script", "Loss/accuracy plots", "README"],
     "stretch_goal": "Add data augmentation and compare results."},
    {"title": "End-to-End ML Web App", "description": "Serve a trained model through an API and a simple UI.",
     "difficulty": "advanced", "skills_practised": ["Machine Learning", "Git & GitHub", "SQL"],
     "estimated_hours": 30, "deliverables": ["Deployed app link", "API docs", "Demo video"],
     "stretch_goal": "Add user history stored in a database."},
]}


def recommend(db, role: str, profile: dict, gap: dict):
    payload = {
        "role": role,
        "readiness_percent": gap["readiness_percent"],
        "starting_level": profile.get("starting_level"),
        "language": profile.get("language"),
        "gaps": [s["skill"] for s in gap["skills"] if s["gap"] > 0],
        "strengths": [s["skill"] for s in gap["skills"] if s["gap"] == 0],
    }
    return run_agent(db, "project_recommender", SYSTEM, payload, ProjectSet, MOCK,
                     validate=lambda r: None if len(r.projects) >= 3 else (_ for _ in ()).throw(ValueError("need 3+ projects")))
