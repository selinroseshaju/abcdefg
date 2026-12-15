import csv
import io
import json
from datetime import datetime, timedelta
from typing import Optional
from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from ai_service import assess_pronunciation_transcript, generate_tutor_reply, get_ai_status
from anki_export import build_apkg_bytes
from database import Base, engine, get_db
from models import (
    Flashcard,
    FlashcardDeck,
    MemoryItem,
    MissionProgress,
    Profile,
    PronunciationLog,
    UnlockedSticker,
)
from schemas import (
    AITutorRequest,
    AudioSettingsUpdate,
    DeckCreate,
    FlashcardCreate,
    FlashcardReviewRequest,
    ImportCardsRequest,
    MemoryReviewRequest,
    MissionCompleteRequest,
    ProfileCreateOrUpdate,
    PronunciationRequest,
)
from seed import seed_database

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Learn with ISA — WonderLearn API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    from database import SessionLocal

    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


def apply_sm2(ease_factor: float, interval_days: float, repetitions: int, quality: int):
    # Configurable SM-2 spaced repetition algorithm
    if quality < 3:
        repetitions = 0
        interval_days = 0.5  # Review again in 12 hours when struggling
    else:
        if repetitions == 0:
            interval_days = 1.0
        elif repetitions == 1:
            interval_days = 3.0
        else:
            interval_days = round(interval_days * ease_factor, 2)
        repetitions += 1

    ease_factor = max(1.3, ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)))
    next_review = datetime.utcnow() + timedelta(days=interval_days)
    return ease_factor, interval_days, repetitions, next_review


def serialize_profile(p: Profile) -> dict:
    return {
        "id": p.id,
        "name": p.name,
        "character_name": p.character_name,
        "avatar": p.avatar,
        "favorite_color": p.favorite_color,
        "pet_sticker": p.pet_sticker,
        "age_group": p.age_group,
        "stars": p.stars,
        "learning_time_seconds": p.learning_time_seconds,
        "music_volume": p.music_volume,
        "voice_volume": p.voice_volume,
        "sfx_volume": p.sfx_volume,
        "muted": p.muted,
        "voice_enabled": p.voice_enabled,
    }


@app.get("/api/health")
def health():
    return {"status": "ok", "app": "Learn with ISA — WonderLearn", "ai": get_ai_status()}


@app.get("/api/state")
def get_full_state(profile_id: Optional[int] = None, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.id == profile_id).first() if profile_id else db.query(Profile).first()
    if not profile:
        seed_database(db)
        profile = db.query(Profile).first()

    progress = db.query(MissionProgress).filter(MissionProgress.profile_id == profile.id).all()
    stickers = db.query(UnlockedSticker).filter(UnlockedSticker.profile_id == profile.id).all()
    memory = db.query(MemoryItem).filter(MemoryItem.profile_id == profile.id).all()
    pronunciations = (
        db.query(PronunciationLog)
        .filter(PronunciationLog.profile_id == profile.id)
        .order_by(PronunciationLog.created_at.desc())
        .limit(20)
        .all()
    )

    return {
        "profile": serialize_profile(profile),
        "progress": [
            {
                "world_id": m.world_id,
                "mission_id": m.mission_id,
                "completed": m.completed,
                "stars_earned": m.stars_earned,
                "best_score": m.best_score,
                "attempts": m.attempts,
            }
            for m in progress
        ],
        "unlocked_stickers": [{"sticker_id": s.sticker_id, "unlocked_at": s.unlocked_at.isoformat()} for s in stickers],
        "memory_items": [
            {
                "id": item.id,
                "concept_id": item.concept_id,
                "world_id": item.world_id,
                "topic": item.topic,
                "prompt": item.prompt,
                "answer": item.answer,
                "ease_factor": item.ease_factor,
                "interval_days": item.interval_days,
                "repetitions": item.repetitions,
                "struggle_count": item.struggle_count,
                "mastery_level": item.mastery_level,
                "due": item.next_review_at <= datetime.utcnow(),
                "next_review_at": item.next_review_at.isoformat(),
            }
            for item in memory
        ],
        "pronunciation_logs": [
            {
                "id": log.id,
                "target_word": log.target_word,
                "recognized_text": log.recognized_text,
                "score": log.score,
                "assessment_mode": log.assessment_mode,
                "feedback": log.feedback,
                "created_at": log.created_at.isoformat(),
            }
            for log in pronunciations
        ],
        "ai_status": get_ai_status(),
    }


@app.post("/api/profile")
def update_profile(payload: ProfileCreateOrUpdate, profile_id: Optional[int] = None, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.id == profile_id).first() if profile_id else db.query(Profile).first()
    if not profile:
        profile = Profile()
        db.add(profile)
    profile.name = payload.name.strip()
    profile.character_name = payload.character_name.strip()
    profile.avatar = payload.avatar
    profile.favorite_color = payload.favorite_color
    profile.pet_sticker = payload.pet_sticker
    profile.age_group = payload.age_group
    db.commit()
    db.refresh(profile)
    return serialize_profile(profile)


@app.patch("/api/profile/{profile_id}/settings")
def update_audio_settings(profile_id: int, payload: AudioSettingsUpdate, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    profile.music_volume = payload.music_volume
    profile.voice_volume = payload.voice_volume
    profile.sfx_volume = payload.sfx_volume
    profile.muted = payload.muted
    profile.voice_enabled = payload.voice_enabled
    if payload.age_group is not None:
        profile.age_group = payload.age_group
    db.commit()
    db.refresh(profile)
    return serialize_profile(profile)


@app.post("/api/missions/complete")
def complete_mission(payload: MissionCompleteRequest, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.id == payload.profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    record = (
        db.query(MissionProgress)
        .filter(
            MissionProgress.profile_id == payload.profile_id,
            MissionProgress.world_id == payload.world_id,
            MissionProgress.mission_id == payload.mission_id,
        )
        .first()
    )
    prev_stars = record.stars_earned if record else 0
    if not record:
        record = MissionProgress(
            profile_id=payload.profile_id,
            world_id=payload.world_id,
            mission_id=payload.mission_id,
            completed=True,
            stars_earned=payload.stars_earned,
            best_score=payload.score,
            attempts=1,
        )
        db.add(record)
    else:
        record.completed = True
        record.stars_earned = max(record.stars_earned, payload.stars_earned)
        record.best_score = max(record.best_score, payload.score)
        record.attempts += 1

    profile.stars += max(1, payload.stars_earned)
    profile.learning_time_seconds += payload.duration_seconds

    # Unlock world reward sticker when completing missions
    world_sticker_map = {
        "alphabet-forest": "alphabet-superstar",
        "number-kingdom": "number-explorer",
        "maths-cave": "maths-wizard",
        "colour-paradise": "rainbow-master",
        "animal-jungle": "animal-detective",
        "underwater-world": "ocean-hero",
        "grand-castle": "crystal-champion",
    }
    newly_unlocked = []
    target_sticker = world_sticker_map.get(payload.world_id)
    if target_sticker:
        has_sticker = (
            db.query(UnlockedSticker)
            .filter(UnlockedSticker.profile_id == profile.id, UnlockedSticker.sticker_id == target_sticker)
            .first()
        )
        if not has_sticker:
            db.add(UnlockedSticker(profile_id=profile.id, sticker_id=target_sticker))
            newly_unlocked.append(target_sticker)

    # Plant or reinforce concepts in Memory Garden
    for concept in payload.concepts:
        cid = concept.get("concept_id")
        if not cid:
            continue
        item = (
            db.query(MemoryItem)
            .filter(MemoryItem.profile_id == profile.id, MemoryItem.concept_id == cid)
            .first()
        )
        if not item:
            item = MemoryItem(
                profile_id=profile.id,
                concept_id=cid,
                world_id=payload.world_id,
                topic=concept.get("topic", "General"),
                prompt=concept.get("prompt", "What did we learn?"),
                answer=concept.get("answer", "Star"),
                mastery_level=2 if payload.score >= 70 else 1,
                next_review_at=datetime.utcnow() + timedelta(days=1),
            )
            db.add(item)
        else:
            q = 5 if payload.score >= 85 else (3 if payload.score >= 60 else 2)
            ef, ivl, reps, nxt = apply_sm2(item.ease_factor, item.interval_days, item.repetitions, q)
            item.ease_factor = ef
            item.interval_days = ivl
            item.repetitions = reps
            item.next_review_at = nxt
            item.last_reviewed_at = datetime.utcnow()
            if q < 3:
                item.struggle_count += 1
            item.mastery_level = min(4, max(1, reps + 1))

    db.commit()
    return {
        "ok": True,
        "stars": profile.stars,
        "newly_unlocked_stickers": newly_unlocked,
    }


@app.post("/api/memory/review")
def review_memory_item(payload: MemoryReviewRequest, db: Session = Depends(get_db)):
    item = (
        db.query(MemoryItem)
        .filter(MemoryItem.profile_id == payload.profile_id, MemoryItem.concept_id == payload.concept_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Memory item not found")

    ef, ivl, reps, nxt = apply_sm2(item.ease_factor, item.interval_days, item.repetitions, payload.quality)
    item.ease_factor = ef
    item.interval_days = ivl
    item.repetitions = reps
    item.next_review_at = nxt
    item.last_reviewed_at = datetime.utcnow()
    if payload.quality < 3:
        item.struggle_count += 1
        item.mastery_level = max(1, item.mastery_level - 1)
    else:
        item.mastery_level = min(4, max(item.mastery_level + 1, reps + 1))

    profile = db.query(Profile).filter(Profile.id == payload.profile_id).first()
    if profile and payload.quality >= 3:
        profile.stars += 1

    db.commit()
    return {
        "concept_id": item.concept_id,
        "mastery_level": item.mastery_level,
        "interval_days": item.interval_days,
        "next_review_at": item.next_review_at.isoformat(),
    }


@app.get("/api/flashcards/decks")
def list_decks(db: Session = Depends(get_db)):
    decks = db.query(FlashcardDeck).all()
    return [
        {
            "id": d.id,
            "slug": d.slug,
            "title": d.title,
            "topic": d.topic,
            "description": d.description,
            "is_premade": d.is_premade,
            "card_count": len(d.cards),
            "cards": [
                {
                    "id": c.id,
                    "front": c.front,
                    "back": c.back,
                    "pronunciation_text": c.pronunciation_text,
                    "image_hint": c.image_hint,
                    "ease_factor": c.ease_factor,
                    "interval_days": c.interval_days,
                    "repetitions": c.repetitions,
                    "due": c.next_review_at <= datetime.utcnow(),
                }
                for c in d.cards
            ],
        }
        for d in decks
    ]


@app.post("/api/flashcards/decks")
def create_deck(payload: DeckCreate, db: Session = Depends(get_db)):
    slug = f"custom-{payload.title.lower().replace(' ', '-')}-{int(datetime.utcnow().timestamp())}"
    deck = FlashcardDeck(
        slug=slug,
        title=payload.title,
        topic=payload.topic,
        description=payload.description,
        is_premade=False,
    )
    db.add(deck)
    db.flush()
    for c in payload.cards:
        db.add(
            Flashcard(
                deck_id=deck.id,
                front=c.front,
                back=c.back,
                pronunciation_text=c.pronunciation_text or c.front,
                image_hint=c.image_hint,
            )
        )
    db.commit()
    db.refresh(deck)
    return {"id": deck.id, "slug": deck.slug, "title": deck.title}


@app.post("/api/flashcards/decks/{deck_id}/cards")
def add_card_to_deck(deck_id: int, payload: FlashcardCreate, db: Session = Depends(get_db)):
    deck = db.query(FlashcardDeck).filter(FlashcardDeck.id == deck_id).first()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    card = Flashcard(
        deck_id=deck.id,
        front=payload.front,
        back=payload.back,
        pronunciation_text=payload.pronunciation_text or payload.front,
        image_hint=payload.image_hint,
    )
    db.add(card)
    db.commit()
    db.refresh(card)
    return {"id": card.id, "front": card.front, "back": card.back}


@app.post("/api/flashcards/cards/{card_id}/review")
def review_flashcard(card_id: int, payload: FlashcardReviewRequest, db: Session = Depends(get_db)):
    card = db.query(Flashcard).filter(Flashcard.id == card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
    ef, ivl, reps, nxt = apply_sm2(card.ease_factor, card.interval_days, card.repetitions, payload.quality)
    card.ease_factor = ef
    card.interval_days = ivl
    card.repetitions = reps
    card.next_review_at = nxt
    db.commit()
    return {"id": card.id, "interval_days": ivl, "repetitions": reps}


@app.post("/api/flashcards/import")
def import_cards(payload: ImportCardsRequest, db: Session = Depends(get_db)):
    slug = f"import-{int(datetime.utcnow().timestamp())}"
    deck = FlashcardDeck(
        slug=slug,
        title=payload.deck_title,
        topic=payload.topic,
        description="Imported flashcard collection",
        is_premade=False,
    )
    db.add(deck)
    db.flush()

    imported = 0
    if payload.format == "json":
        try:
            items = json.loads(payload.content)
            for item in items:
                front = str(item.get("front", "")).strip()
                back = str(item.get("back", "")).strip()
                if front and back:
                    db.add(
                        Flashcard(
                            deck_id=deck.id,
                            front=front,
                            back=back,
                            pronunciation_text=str(item.get("pronunciation_text", front)),
                            image_hint=str(item.get("image_hint", "")),
                        )
                    )
                    imported += 1
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Invalid JSON: {exc}")
    else:
        reader = csv.reader(io.StringIO(payload.content))
        for row in reader:
            if len(row) >= 2:
                front, back = row[0].strip(), row[1].strip()
                if front.lower() == "front" and back.lower() == "back":
                    continue
                if front and back:
                    db.add(Flashcard(deck_id=deck.id, front=front, back=back, pronunciation_text=front))
                    imported += 1

    db.commit()
    return {"deck_id": deck.id, "imported_count": imported}


@app.get("/api/flashcards/decks/{deck_id}/export-apkg")
def export_anki_apkg(deck_id: int, db: Session = Depends(get_db)):
    deck = db.query(FlashcardDeck).filter(FlashcardDeck.id == deck_id).first()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    apkg_bytes = build_apkg_bytes(deck)
    filename = f"{deck.slug}.apkg"
    return Response(
        content=apkg_bytes,
        media_type="application/octet-stream",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.get("/api/flashcards/decks/{deck_id}/export-json")
def export_deck_json(deck_id: int, db: Session = Depends(get_db)):
    deck = db.query(FlashcardDeck).filter(FlashcardDeck.id == deck_id).first()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    return {
        "title": deck.title,
        "topic": deck.topic,
        "cards": [
            {"front": c.front, "back": c.back, "pronunciation_text": c.pronunciation_text} for c in deck.cards
        ],
    }


@app.post("/api/ai/tutor")
async def ai_tutor(payload: AITutorRequest):
    return await generate_tutor_reply(
        explorer_name=payload.explorer_name,
        character_name=payload.character_name,
        world_id=payload.world_id,
        question=payload.question,
        context=payload.context,
    )


@app.post("/api/ai/pronunciation")
def evaluate_pronunciation(payload: PronunciationRequest, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.id == payload.profile_id).first()
    explorer_name = profile.name if profile else "Explorer"
    char_name = profile.character_name if profile else "Milo"

    result = assess_pronunciation_transcript(
        explorer_name=explorer_name,
        character_name=char_name,
        target_word=payload.target_word,
        spoken_transcript=payload.spoken_transcript,
    )
    if profile:
        db.add(
            PronunciationLog(
                profile_id=profile.id,
                target_word=payload.target_word,
                recognized_text=payload.spoken_transcript,
                score=result["score"],
                assessment_mode=result["mode"],
                feedback=result["feedback"],
            )
        )
        if result["passed"]:
            profile.stars += 1
            has_speaker = (
                db.query(UnlockedSticker)
                .filter(UnlockedSticker.profile_id == profile.id, UnlockedSticker.sticker_id == "super-speaker")
                .first()
            )
            if not has_speaker:
                db.add(UnlockedSticker(profile_id=profile.id, sticker_id="super-speaker"))
        db.commit()

    return result
