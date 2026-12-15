# Learn with ISA — WonderLearn: The Lost Kingdom of Knowledge

**Tagline:** Learn. Explore. Play. Discover.

An interactive, story-driven, animated kindergarten learning adventure built with **React, TypeScript, Vite, Tailwind CSS, Framer Motion, Three.js (React Three Fiber)**, and a **Python FastAPI + SQLite/SQLAlchemy** backend.

---

## Key Features

- **Cinematic 8-Scene Introduction**: Animated WonderWorld castle, 3D Crystal of Knowledge, storm shatter sequence, Milo's entrance, Explorer Name & Companion customization, and Skip/Replay options.
- **Meadow-Style Living Home UI**: Staggered video-inspired reveal animation over drifting clouds, swaying grass, floating sparkles, and customized `[ExplorerName] & [CompanionName]'s Learn with ISA Wonder Kingdom` hero + interactive `CHAPTERS` strip.
- **Explorer Name & Character Customizer**: Personalizes the adventure title, companion nickname, avatar style, favourite colour, pet sticker, and age difficulty (`3–4`, `5–6`, `7–8`).
- **Seven Interactive Magical Worlds**:
  1. **Alphabet Forest** (Bibi Bunny) — Giant A–Z phonics, animated objects, case/sound matching, HTML5 Canvas sparkle letter tracing, word builder, and AI Voice Teacher.
  2. **Number Kingdom** (Tiko Turtle) — Age-adapted counting (`1–10`/`20`/`100`), star bridge counted aloud, missing numbers, ascending order, and number patterns.
  3. **Maths Magic Cave** (Tiko Turtle) — Visual apple addition bowl, gem subtraction, interactive number line, and illustrated word problems.
  4. **Colour & Shape Paradise** (Luna Fairy) — Restore the grey rainbow, colour mixing cauldron, 2D & 3D shape explorer, and size sorting.
  5. **Animal & Nature Jungle** (Professor Owl) — Synthesized animal voices, wild/domestic sorting, five senses, and weather/nature science.
  6. **Underwater Discovery** (Captain Splash) — Coral reef creatures, bubble fish counting, and ocean conservation cleanup.
  7. **The Grand Knowledge Castle** (All Companions) — Rhyming library, playable rainbow xylophone, castle drawing easel, life skills, and the 3D Crystal Restoration finale.
- **AI Voice Teacher & Pronunciation Practice**: Speaks instructions aloud, records microphone input via Web Speech API (with tap/text fallback), and evaluates responses via `/api/ai/pronunciation`. Transparently indicates **Demo Transcript Mode** unless `AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION` are configured.
- **Memory Garden (SM-2 Spaced Repetition)** & **Flashcard Library with Anki `.apkg` Export**: 9 premade decks, CSV/JSON import, custom deck/card creation, and real `.apkg` Anki binary export.
- **Parent Dashboard** (PIN `1234`): Learning time, completed worlds/missions, struggling concepts, private pronunciation logs, age difficulty, and multi-channel volume controls.

---

## Setup & Running Locally

### 1. Backend (FastAPI)

```powershell
cd backend
python -m pip install -r requirements.txt
copy .env.example .env   # Optional: add OPENAI_API_KEY, GEMINI_API_KEY, AZURE_SPEECH_KEY
uvicorn main:app --reload --port 8000
```

### 2. Frontend (Vite + React)

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173` in your browser!

---

## Environment Variables (`backend/.env`)

- `OPENAI_API_KEY` / `GEMINI_API_KEY`: Enables live LLM tutoring in `/api/ai/tutor` (runs in transparent Demo Mode if omitted).
- `AZURE_SPEECH_KEY` & `AZURE_SPEECH_REGION`: Enables phoneme-level pronunciation scoring (uses Demo Transcript similarity if omitted).
- `DATABASE_URL`: Defaults to local SQLite `sqlite:///./wonderlearn.db` (supports PostgreSQL/Supabase URLs).
