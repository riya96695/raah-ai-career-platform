from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.sql import func
from db import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String)
    profile = Column(JSON)
    selected_role = Column(String, nullable=True)
    skill_levels = Column(JSON, nullable=True)


class Assessment(Base):
    __tablename__ = "assessments"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    role = Column(String)
    questions = Column(JSON)  # includes answer_index, never sent to client
    result = Column(JSON, nullable=True)


class AICache(Base):
    __tablename__ = "ai_cache"
    key = Column(String, primary_key=True)
    value = Column(JSON)


class RoadmapRecord(Base):
    __tablename__ = "roadmaps"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    role = Column(String)
    data = Column(JSON)  # weeks -> tasks (each task has id + done flag)


class Account(Base):
    __tablename__ = "accounts"
    id = Column(Integer, primary_key=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    user_id = Column(Integer, ForeignKey("users.id"))


class AuthToken(Base):
    __tablename__ = "auth_tokens"
    token = Column(String, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))


class ChatMessage(Base):
    __tablename__ = "chat_messages"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    role = Column(String)  # "user" or "assistant"
    content = Column(Text)


class NudgeConfig(Base):
    __tablename__ = "nudge_configs"
    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
    enabled = Column(Boolean, default=True)
    channel = Column(String, default="in_app")  # "in_app" or "telegram"
    telegram_bot_token = Column(String, nullable=True)
    telegram_chat_id = Column(String, nullable=True)
    inactivity_days_threshold = Column(Integer, default=3)


class NudgeLog(Base):
    __tablename__ = "nudge_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    channel = Column(String)
    message = Column(Text)
    delivered = Column(Boolean, default=True)
    status_note = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
