from agents.base import run_agent
from schemas import CareerAdvice

SYSTEM = """You are a career advisor for Indian engineering students entering the technology industry.
Input is a JSON student profile. Recommend exactly 3 technology career paths that fit the student.
Rules:
- Base fit_percent (0-100) on the student's interests, skills, education and goal. Be honest, not flattering.
- reason: 1-2 sentences tied to THIS student's profile, not generic.
- key_skills: 4-6 skills needed for the role.
- next_step: one concrete action they can start this week.
- If starting_level is "zero", the student knows nothing about tech: use very simple words, no jargon,
  and explain what the role actually does day to day inside the reason.
- If language is "hinglish", write all text in simple Hinglish (Hindi in Roman script mixed with English).
- suggested_action: one overall next step (e.g. a small beginner project or intro module).
Return only JSON matching the schema."""

MOCK = {
    "paths": [
        {"role": "AI/ML Engineer", "fit_percent": 86,
         "reason": "Your interest in AI and Python basics line up directly with this role.",
         "key_skills": ["Python", "Statistics", "Linear Algebra", "Machine Learning", "PyTorch"],
         "next_step": "Complete an intro ML course module and train a simple classifier."},
        {"role": "Data Scientist", "fit_percent": 78,
         "reason": "Problem solving plus Python is a strong base for data analysis work.",
         "key_skills": ["Python", "Pandas", "Statistics", "SQL", "Data Visualization"],
         "next_step": "Analyse one public dataset and write down 3 insights."},
        {"role": "Backend Developer", "fit_percent": 64,
         "reason": "Programming fundamentals transfer well, though your AI interest points elsewhere.",
         "key_skills": ["Python", "APIs", "Databases", "Git", "System Design"],
         "next_step": "Build a small REST API with FastAPI."},
    ],
    "suggested_action": "Try one beginner AI project to confirm your interest before committing.",
}


def advise(db, profile: dict):
    return run_agent(db, "career_advisor", SYSTEM, profile, CareerAdvice, MOCK)
