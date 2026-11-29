from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class ProfileIn(BaseModel):
    name: str
    education: str
    year: str
    starting_level: Literal["zero", "some", "skilled"] = "some"
    skills: List[str] = []
    interests: List[str] = []
    career_goal: str = "Not sure"
    hours_per_week: int = Field(10, ge=1, le=60)
    timeline_weeks: int = Field(12, ge=4, le=24)
    language: Literal["english", "hinglish"] = "english"


# ---- AI output schemas (Gemini must return exactly this) ----
class CareerPath(BaseModel):
    role: str
    fit_percent: int
    reason: str
    key_skills: List[str]
    next_step: str


class CareerAdvice(BaseModel):
    paths: List[CareerPath]
    suggested_action: str


class MCQ(BaseModel):
    id: int
    skill: str
    question: str
    options: List[str]
    answer_index: int
    difficulty: Literal["easy", "medium", "hard"]


class QuestionSet(BaseModel):
    questions: List[MCQ]


# ---- API input schemas ----
class SelectRoleIn(BaseModel):
    role: str


class SubmitIn(BaseModel):
    assessment_id: int
    answers: Dict[int, int]  # question id -> chosen option index


# ---- Skill gap ----
class SkillGapItem(BaseModel):
    skill: str
    required_level: Literal["beginner", "intermediate", "advanced"]
    current_level: Literal["none", "beginner", "intermediate", "advanced"]
    importance: Literal["high", "medium", "low"]
    evidence: str


class GapAnalysis(BaseModel):
    skills: List[SkillGapItem]
    summary: str
    biggest_gap: str


# ---- Roadmap ----
class RoadmapTask(BaseModel):
    title: str
    type: Literal["learn", "practice", "project", "review"]
    hours: float
    resource: str
    why: str


class RoadmapWeek(BaseModel):
    week: int
    focus: str
    skills: List[str]
    tasks: List[RoadmapTask]
    milestone: str


class RoadmapPlan(BaseModel):
    summary: str
    weeks: List[RoadmapWeek]


# ---- Projects ----
class Project(BaseModel):
    title: str
    description: str
    difficulty: Literal["beginner", "intermediate", "advanced"]
    skills_practised: List[str]
    estimated_hours: int
    deliverables: List[str]
    stretch_goal: str


class ProjectSet(BaseModel):
    projects: List[Project]


class TaskUpdateIn(BaseModel):
    done: bool


class SignupIn(BaseModel):
    name: str
    email: str
    password: str


class LoginIn(BaseModel):
    email: str
    password: str


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=1000)


# ---- 1. Zero-Knowledge Explorer ----
class ExplorerQuizIn(BaseModel):
    thinking_style: str
    favorite_activity: str
    curiosity_topic: str
    work_style: str


class ExplorerMatch(BaseModel):
    domain_id: str
    role: str
    fit_percent: int
    plain_explanation: str
    real_example: str
    first_taste_tip: str


class ExplorerAdvice(BaseModel):
    intro: str
    matches: List[ExplorerMatch]


# ---- 2. Opportunity Radar ----
class OpportunityCoverIn(BaseModel):
    opportunity_id: str


class OpportunityCoverOut(BaseModel):
    subject: str
    cover_note: str
    highlights: List[str]
    prep_tip: str


# ---- 3. Daily Tech Digest ----
class DigestItem(BaseModel):
    title: str
    source: str
    url: str
    summary: str
    why_it_matters: str
    is_breaking_change: bool
    affected_skill: str
    action_for_roadmap: str


class DigestSet(BaseModel):
    role_focus: str
    items: List[DigestItem]


# ---- 4. Smart Nudges ----
class NudgeConfigIn(BaseModel):
    enabled: bool = True
    channel: Literal["in_app", "telegram"] = "in_app"
    telegram_bot_token: Optional[str] = None
    telegram_chat_id: Optional[str] = None
    inactivity_days_threshold: int = Field(3, ge=1, le=14)


class NudgeGenerateIn(BaseModel):
    days_inactive: int = Field(3, ge=0, le=30)
    send_telegram: bool = False


class NudgeMessageOut(BaseModel):
    headline: str
    message: str
    micro_task: str
