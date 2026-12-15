import os
import re
from difflib import SequenceMatcher
import httpx


def get_ai_status() -> dict:
    has_openai = bool(os.getenv("OPENAI_API_KEY"))
    has_gemini = bool(os.getenv("GEMINI_API_KEY"))
    has_azure_speech = bool(os.getenv("AZURE_SPEECH_KEY") and os.getenv("AZURE_SPEECH_REGION"))
    return {
        "llm_configured": has_openai or has_gemini,
        "llm_provider": "openai" if has_openai else ("gemini" if has_gemini else "demo"),
        "pronunciation_configured": has_azure_speech,
        "pronunciation_provider": "azure-speech" if has_azure_speech else "demo-transcript",
        "setup_hint": (
            "Set OPENAI_API_KEY or GEMINI_API_KEY for live LLM tutoring, and AZURE_SPEECH_KEY + AZURE_SPEECH_REGION "
            "for phoneme-level pronunciation scoring. Currently running in transparent Demo Mode."
            if not (has_openai or has_gemini)
            else "Live AI configured."
        ),
    }


async def generate_tutor_reply(explorer_name: str, character_name: str, world_id: str, question: str, context: str) -> dict:
    openai_key = os.getenv("OPENAI_API_KEY")
    gemini_key = os.getenv("GEMINI_API_KEY")

    system_prompt = (
        f"You are {character_name}, a warm, playful magical creature teacher in 'Learn with ISA: WonderLearn'. "
        f"You are guiding a young kindergarten explorer named {explorer_name} in {world_id}. "
        "Keep answers to 2 short cheerful sentences suitable for ages 4-7, encouraging curiosity and kindness."
    )

    if openai_key:
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {openai_key}"},
                    json={
                        "model": os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": f"Context: {context}\nExplorer says: {question}"},
                        ],
                        "max_tokens": 120,
                        "temperature": 0.7,
                    },
                )
                resp.raise_for_status()
                text = resp.json()["choices"][0]["message"]["content"].strip()
                return {"reply": text, "mode": "live-openai", "configured": True}
        except Exception as exc:
            return {
                "reply": f"Hi {explorer_name}! Let's explore {world_id.replace('-', ' ')} together — try tapping the glowing objects to hear them! (Fallback demo note: {exc})",
                "mode": "demo-fallback",
                "configured": False,
            }

    if gemini_key:
        try:
            model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={gemini_key}"
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(
                    url,
                    json={
                        "contents": [
                            {"parts": [{"text": f"{system_prompt}\nContext: {context}\nExplorer says: {question}"}]}
                        ]
                    },
                )
                resp.raise_for_status()
                data = resp.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                return {"reply": text, "mode": "live-gemini", "configured": True}
        except Exception as exc:
            return {
                "reply": f"Hi {explorer_name}! Let's solve this step by step together! (Fallback demo note: {exc})",
                "mode": "demo-fallback",
                "configured": False,
            }

    # Honest, clearly labeled Demo Mode when no API key is configured
    q = question.lower()
    if "hint" in q or "help" in q:
        reply = f"Don't worry, {explorer_name}! Take a deep breath, listen closely to the clue, and let's look at the shapes and sounds together!"
    elif "why" in q or "what" in q:
        reply = f"Great question, {explorer_name}! Every flower, letter, and number in WonderWorld has a story — tap the glowing clue to hear it!"
    else:
        reply = f"You're doing wonderfully, {explorer_name}! {character_name} believes in you — let's collect the next shining star!"

    return {"reply": reply, "mode": "demo", "configured": False}


def assess_pronunciation_transcript(explorer_name: str, character_name: str, target_word: str, spoken_transcript: str) -> dict:
    """
    Transparently reports whether phoneme-level pronunciation API (Azure Speech) is configured.
    When unconfigured, uses explicit transcript matching labeled 'demo-transcript' rather than claiming
    phoneme-level pronunciation scoring.
    """
    azure_configured = bool(os.getenv("AZURE_SPEECH_KEY") and os.getenv("AZURE_SPEECH_REGION"))
    clean_target = re.sub(r"[^a-z0-9 ]", "", target_word.lower()).strip()
    clean_spoken = re.sub(r"[^a-z0-9 ]", "", spoken_transcript.lower()).strip()

    if not clean_spoken:
        return {
            "score": 0,
            "passed": False,
            "mode": "azure-speech" if azure_configured else "demo-transcript",
            "phoneme_accuracy_available": azure_configured,
            "feedback": f"I didn't hear anything yet, {explorer_name}! Tap the microphone and say '{target_word}' aloud, or tap Practice Word.",
        }

    ratio = SequenceMatcher(None, clean_target, clean_spoken).ratio()
    contains = clean_target in clean_spoken or clean_spoken in clean_target
    score = int(round((0.95 if contains and ratio > 0.7 else ratio) * 100))

    if score >= 80:
        feedback = f"WONDERFUL, {explorer_name}! You said '{target_word}' so clearly! {character_name} is cheering for you!"
        passed = True
    elif score >= 50:
        feedback = f"Almost there, {explorer_name}! I heard '{spoken_transcript}'. Let's say '{target_word}' slowly together!"
        passed = False
    else:
        feedback = f"Good try, {explorer_name}! Let's listen to '{target_word}' once more and try together — you've got this!"
        passed = False

    return {
        "score": score,
        "passed": passed,
        "mode": "demo-transcript" if not azure_configured else "azure-speech-ready",
        "phoneme_accuracy_available": azure_configured,
        "feedback": feedback,
    }
