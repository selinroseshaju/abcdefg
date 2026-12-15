import { AIStatus, FlashcardDeck, MemoryItem, MissionProgressItem, Profile, PronunciationLog } from '../types/game';

const BASE = '/api';

export interface FullGameState {
  profile: Profile;
  progress: MissionProgressItem[];
  unlocked_stickers: { sticker_id: string; unlocked_at: string }[];
  memory_items: MemoryItem[];
  pronunciation_logs: PronunciationLog[];
  ai_status: AIStatus;
}

const DEFAULT_LOCAL_STATE: FullGameState = {
  profile: {
    id: 1,
    name: 'Isa',
    character_name: 'Milo',
    avatar: 'meadow-explorer',
    favorite_color: '#38bdf8',
    pet_sticker: 'dragon',
    age_group: 5,
    stars: 3,
    learning_time_seconds: 0,
    music_volume: 0.32,
    voice_volume: 0.95,
    sfx_volume: 0.75,
    muted: false,
    voice_enabled: true,
  },
  progress: [],
  unlocked_stickers: [{ sticker_id: 'star-explorer', unlocked_at: new Date().toISOString() }],
  memory_items: [],
  pronunciation_logs: [],
  ai_status: {
    llm_configured: false,
    llm_provider: 'demo',
    pronunciation_configured: false,
    pronunciation_provider: 'demo-transcript',
    setup_hint: 'Demo mode active.',
  },
};

export async function fetchGameState(): Promise<FullGameState> {
  try {
    const res = await fetch(`${BASE}/state`);
    if (!res.ok) throw new Error('Backend unavailable');
    const data = await res.json();
    localStorage.setItem('wonderlearn_state_cache', JSON.stringify(data));
    return data;
  } catch {
    const cached = localStorage.getItem('wonderlearn_state_cache');
    return cached ? JSON.parse(cached) : DEFAULT_LOCAL_STATE;
  }
}

export async function saveProfile(payload: {
  name: string;
  character_name: string;
  avatar: string;
  favorite_color: string;
  pet_sticker: string;
  age_group: number;
}, profileId?: number): Promise<Profile> {
  const res = await fetch(`${BASE}/profile${profileId ? `?profile_id=${profileId}` : ''}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to save profile');
  return res.json();
}

export async function updateAudioSettings(
  profileId: number,
  payload: {
    music_volume: number;
    voice_volume: number;
    sfx_volume: number;
    muted: boolean;
    voice_enabled: boolean;
    age_group?: number;
  }
): Promise<Profile> {
  const res = await fetch(`${BASE}/profile/${profileId}/settings`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update settings');
  return res.json();
}

export async function completeMissionApi(payload: {
  profile_id: number;
  world_id: string;
  mission_id: string;
  score: number;
  stars_earned: number;
  duration_seconds: number;
  concepts: { concept_id: string; topic: string; prompt: string; answer: string }[];
}) {
  const res = await fetch(`${BASE}/missions/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to save mission progress');
  return res.json();
}

export async function reviewMemoryApi(profile_id: number, concept_id: string, quality: number) {
  const res = await fetch(`${BASE}/memory/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profile_id, concept_id, quality }),
  });
  if (!res.ok) throw new Error('Failed to review memory item');
  return res.json();
}

export async function fetchDecks(): Promise<FlashcardDeck[]> {
  const res = await fetch(`${BASE}/flashcards/decks`);
  if (!res.ok) throw new Error('Failed to load decks');
  return res.json();
}

export async function createDeckApi(payload: {
  title: string;
  topic: string;
  description: string;
  cards: { front: string; back: string; pronunciation_text: string }[];
}) {
  const res = await fetch(`${BASE}/flashcards/decks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to create deck');
  return res.json();
}

export async function addCardApi(deckId: number, payload: { front: string; back: string; pronunciation_text: string }) {
  const res = await fetch(`${BASE}/flashcards/decks/${deckId}/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to add card');
  return res.json();
}

export async function reviewCardApi(cardId: number, quality: number) {
  const res = await fetch(`${BASE}/flashcards/cards/${cardId}/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quality }),
  });
  if (!res.ok) throw new Error('Failed to review card');
  return res.json();
}

export async function importCardsApi(payload: { deck_title: string; topic: string; format: 'json' | 'csv'; content: string }) {
  const res = await fetch(`${BASE}/flashcards/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to import deck');
  return res.json();
}

export async function askAiTutorApi(payload: {
  profile_id: number;
  world_id: string;
  explorer_name: string;
  character_name: string;
  question: string;
  context?: string;
}): Promise<{ reply: string; mode: string; configured: boolean }> {
  const res = await fetch(`${BASE}/ai/tutor`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Tutor request failed');
  return res.json();
}

export async function evaluatePronunciationApi(payload: {
  profile_id: number;
  target_word: string;
  spoken_transcript: string;
  has_audio: boolean;
}): Promise<{
  score: number;
  passed: boolean;
  mode: string;
  phoneme_accuracy_available: boolean;
  feedback: string;
}> {
  const res = await fetch(`${BASE}/ai/pronunciation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Pronunciation request failed');
  return res.json();
}
