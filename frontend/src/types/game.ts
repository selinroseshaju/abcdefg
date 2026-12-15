export type CharacterId =
  | 'milo'
  | 'isa'
  | 'bibi-bunny'
  | 'tiko-turtle'
  | 'luna-fairy'
  | 'professor-owl'
  | 'captain-splash'
  | 'dino'
  | 'butterfly'
  | 'flying-star'
  | 'mochi-bear'
  | 'boba-duck';

export type CharacterMood =
  | 'idle'
  | 'happy'
  | 'laughing'
  | 'clapping'
  | 'dancing'
  | 'jumping'
  | 'thinking'
  | 'surprised'
  | 'sad'
  | 'excited'
  | 'talking';

export type WorldId =
  | 'alphabet-forest'
  | 'number-kingdom'
  | 'maths-cave'
  | 'colour-paradise'
  | 'animal-jungle'
  | 'underwater-world'
  | 'grand-castle';

export interface Profile {
  id: number;
  name: string;
  character_name: string;
  avatar: string;
  favorite_color: string;
  pet_sticker: string;
  age_group: number;
  stars: number;
  learning_time_seconds: number;
  music_volume: number;
  voice_volume: number;
  sfx_volume: number;
  muted: boolean;
  voice_enabled: boolean;
}

export interface MissionProgressItem {
  world_id: WorldId;
  mission_id: string;
  completed: boolean;
  stars_earned: number;
  best_score: number;
  attempts: number;
}

export interface MemoryItem {
  id: number;
  concept_id: string;
  world_id: string;
  topic: string;
  prompt: string;
  answer: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  struggle_count: number;
  mastery_level: number;
  due: boolean;
  next_review_at: string;
}

export interface PronunciationLog {
  id: number;
  target_word: string;
  recognized_text: string;
  score: number;
  assessment_mode: string;
  feedback: string;
  created_at: string;
}

export interface AIStatus {
  llm_configured: boolean;
  llm_provider: string;
  pronunciation_configured: boolean;
  pronunciation_provider: string;
  setup_hint: string;
}

export interface WorldConfig {
  id: WorldId;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  character: CharacterId;
  characterDisplayName: string;
  image: string;
  accentColor: string;
  gradient: string;
  storyIntro: string;
  missions: { id: string; title: string; description: string }[];
}

export interface Flashcard {
  id: number;
  front: string;
  back: string;
  pronunciation_text: string;
  image_hint: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  due: boolean;
}

export interface FlashcardDeck {
  id: number;
  slug: string;
  title: string;
  topic: string;
  description: string;
  is_premade: boolean;
  card_count: number;
  cards: Flashcard[];
}

export interface StickerDef {
  id: string;
  name: string;
  category: 'creature' | 'badge';
  description: string;
  color: string;
}
