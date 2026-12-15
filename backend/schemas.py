from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class ProfileCreateOrUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=64)
    character_name: str = Field(default="Milo", min_length=1, max_length=64)
    avatar: str = "meadow-explorer"
    favorite_color: str = "#38bdf8"
    pet_sticker: str = "dragon"
    age_group: int = Field(default=5, ge=3, le=8)


class AudioSettingsUpdate(BaseModel):
    music_volume: float = Field(ge=0.0, le=1.0)
    voice_volume: float = Field(ge=0.0, le=1.0)
    sfx_volume: float = Field(ge=0.0, le=1.0)
    muted: bool = False
    voice_enabled: bool = True
    age_group: Optional[int] = Field(default=None, ge=3, le=8)


class MissionCompleteRequest(BaseModel):
    profile_id: int
    world_id: str
    mission_id: str
    score: int = Field(ge=0, le=100)
    stars_earned: int = Field(ge=1, le=3)
    duration_seconds: int = Field(default=30, ge=0, le=3600)
    concepts: List[dict] = Field(default_factory=list)


class MemoryReviewRequest(BaseModel):
    profile_id: int
    concept_id: str
    quality: int = Field(ge=0, le=5)  # SM-2 quality 0-5


class FlashcardCreate(BaseModel):
    front: str
    back: str
    pronunciation_text: str = ""
    image_hint: str = ""


class DeckCreate(BaseModel):
    title: str
    topic: str
    description: str = ""
    cards: List[FlashcardCreate] = Field(default_factory=list)


class FlashcardReviewRequest(BaseModel):
    quality: int = Field(ge=0, le=5)


class ImportCardsRequest(BaseModel):
    deck_title: str
    topic: str
    format: str = "json"  # json or csv
    content: str


class AITutorRequest(BaseModel):
    profile_id: int
    world_id: str
    explorer_name: str
    character_name: str
    question: str
    context: str = ""


class PronunciationRequest(BaseModel):
    profile_id: int
    target_word: str
    spoken_transcript: str = ""
    has_audio: bool = False
