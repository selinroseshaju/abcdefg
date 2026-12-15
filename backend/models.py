from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from database import Base


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(64), nullable=False, default="Explorer")
    character_name = Column(String(64), nullable=False, default="Milo")
    avatar = Column(String(64), nullable=False, default="meadow-explorer")
    favorite_color = Column(String(32), nullable=False, default="#38bdf8")
    pet_sticker = Column(String(64), nullable=False, default="dragon")
    age_group = Column(Integer, nullable=False, default=5)
    stars = Column(Integer, nullable=False, default=0)
    learning_time_seconds = Column(Integer, nullable=False, default=0)
    music_volume = Column(Float, nullable=False, default=0.35)
    voice_volume = Column(Float, nullable=False, default=0.95)
    sfx_volume = Column(Float, nullable=False, default=0.75)
    muted = Column(Boolean, nullable=False, default=False)
    voice_enabled = Column(Boolean, nullable=False, default=True)
    parent_pin = Column(String(16), nullable=False, default="1234")
    created_at = Column(DateTime, default=datetime.utcnow)

    progress = relationship("MissionProgress", back_populates="profile", cascade="all, delete-orphan")
    memory_items = relationship("MemoryItem", back_populates="profile", cascade="all, delete-orphan")
    stickers = relationship("UnlockedSticker", back_populates="profile", cascade="all, delete-orphan")
    pronunciations = relationship("PronunciationLog", back_populates="profile", cascade="all, delete-orphan")


class MissionProgress(Base):
    __tablename__ = "mission_progress"

    id = Column(Integer, primary_key=True, index=True)
    profile_id = Column(Integer, ForeignKey("profiles.id"), nullable=False)
    world_id = Column(String(64), nullable=False)
    mission_id = Column(String(64), nullable=False)
    completed = Column(Boolean, nullable=False, default=False)
    stars_earned = Column(Integer, nullable=False, default=0)
    best_score = Column(Integer, nullable=False, default=0)
    attempts = Column(Integer, nullable=False, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    profile = relationship("Profile", back_populates="progress")


class MemoryItem(Base):
    __tablename__ = "memory_items"

    id = Column(Integer, primary_key=True, index=True)
    profile_id = Column(Integer, ForeignKey("profiles.id"), nullable=False)
    concept_id = Column(String(64), nullable=False)
    world_id = Column(String(64), nullable=False)
    topic = Column(String(64), nullable=False)
    prompt = Column(String(256), nullable=False)
    answer = Column(String(128), nullable=False)
    ease_factor = Column(Float, nullable=False, default=2.5)
    interval_days = Column(Float, nullable=False, default=1.0)
    repetitions = Column(Integer, nullable=False, default=0)
    struggle_count = Column(Integer, nullable=False, default=0)
    mastery_level = Column(Integer, nullable=False, default=1)  # 1:seed, 2:sprout, 3:bloom, 4:tree
    next_review_at = Column(DateTime, default=datetime.utcnow)
    last_reviewed_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("Profile", back_populates="memory_items")


class UnlockedSticker(Base):
    __tablename__ = "unlocked_stickers"

    id = Column(Integer, primary_key=True, index=True)
    profile_id = Column(Integer, ForeignKey("profiles.id"), nullable=False)
    sticker_id = Column(String(64), nullable=False)
    unlocked_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("Profile", back_populates="stickers")


class PronunciationLog(Base):
    __tablename__ = "pronunciation_logs"

    id = Column(Integer, primary_key=True, index=True)
    profile_id = Column(Integer, ForeignKey("profiles.id"), nullable=False)
    target_word = Column(String(64), nullable=False)
    recognized_text = Column(String(128), nullable=False, default="")
    score = Column(Integer, nullable=False, default=0)
    assessment_mode = Column(String(32), nullable=False, default="demo-transcript")
    feedback = Column(String(256), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("Profile", back_populates="pronunciations")


class FlashcardDeck(Base):
    __tablename__ = "flashcard_decks"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(64), unique=True, nullable=False)
    title = Column(String(128), nullable=False)
    topic = Column(String(64), nullable=False)
    description = Column(Text, nullable=False, default="")
    is_premade = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    cards = relationship("Flashcard", back_populates="deck", cascade="all, delete-orphan")


class Flashcard(Base):
    __tablename__ = "flashcards"

    id = Column(Integer, primary_key=True, index=True)
    deck_id = Column(Integer, ForeignKey("flashcard_decks.id"), nullable=False)
    front = Column(String(128), nullable=False)
    back = Column(String(256), nullable=False)
    pronunciation_text = Column(String(256), nullable=False, default="")
    image_hint = Column(String(128), nullable=False, default="")
    ease_factor = Column(Float, nullable=False, default=2.5)
    interval_days = Column(Float, nullable=False, default=1.0)
    repetitions = Column(Integer, nullable=False, default=0)
    next_review_at = Column(DateTime, default=datetime.utcnow)

    deck = relationship("FlashcardDeck", back_populates="cards")
