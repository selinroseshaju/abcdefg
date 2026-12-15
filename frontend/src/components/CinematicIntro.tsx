import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, SkipForward, ArrowRight, Volume2 } from 'lucide-react';
import { CharacterSprite } from './characters/CharacterSprite';
import { MagicalEffectsLayer } from './effects/MagicalEffectsLayer';
import { soundEngine } from '../audio/soundEngine';

interface CinematicIntroProps {
  initialName: string;
  initialCharName: string;
  onComplete: (explorerName?: string, characterName?: string) => void;
  onSkip: () => void;
}

const CARTOON_SCENES = [
  {
    id: 1,
    speaker: 'isa' as const,
    speakerLabel: 'ISA',
    line: 'Hiiii, little explorer! 🌈 Welcome to our sunny meadow!',
    mood: 'happy' as const,
    bg: 'from-sky-400 via-sky-200 to-emerald-200',
  },
  {
    id: 2,
    speaker: 'flying-star' as const,
    speakerLabel: 'Starry',
    line: 'WHOOSH! A playful wind scattered the magic stars across 7 worlds!',
    mood: 'surprised' as const,
    bg: 'from-indigo-500 via-purple-400 to-pink-300',
  },
  {
    id: 3,
    speaker: 'milo' as const,
    speakerLabel: 'Milo',
    line: 'Oh no! The magical stars have disappeared! Can you help me collect them?',
    mood: 'sad' as const,
    bg: 'from-amber-300 via-sky-300 to-emerald-200',
  },
  {
    id: 4,
    speaker: 'dino' as const,
    speakerLabel: 'Pip Dino',
    line: 'ROAR! Tap letters, count animals, and win shiny Gold Coins!',
    mood: 'excited' as const,
    bg: 'from-emerald-400 via-teal-200 to-amber-100',
  },
  {
    id: 5,
    speaker: 'isa' as const,
    speakerLabel: 'ISA',
    line: 'What is your name, little hero? Let’s play!',
    mood: 'dancing' as const,
    bg: 'from-sky-400 via-cyan-200 to-lime-200',
  },
];

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  initialName,
  initialCharName,
  onComplete,
  onSkip,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [nameInput, setNameInput] = useState(initialName === 'Isa' ? '' : initialName);
  const [charNameInput, setCharNameInput] = useState(initialCharName || 'Milo');
  const [speaking, setSpeaking] = useState(false);

  const scene = CARTOON_SCENES[sceneIdx];

  useEffect(() => {
    const unsub = soundEngine.onSpeakingChange(setSpeaking);
    return () => {
      unsub();
    };
  }, []);

  const speakCurrent = (idx = sceneIdx) => {
    const s = CARTOON_SCENES[idx];
    soundEngine.markUserInteraction();
    soundEngine.startMusic('menu');
    soundEngine.playSfx(idx === 1 ? 'boing' : 'giggle');
    soundEngine.speak(s.line.replace('🌈', ''), s.speaker);
  };

  const nextScene = () => {
    const next = sceneIdx + 1;
    setSceneIdx(next);
    speakCurrent(next);
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playSfx('partyHorn');
    const finalName = nameInput.trim() || 'Isa';
    const finalChar = charNameInput.trim() || 'Milo';
    soundEngine.speak(`YAAAY ${finalName}! Let’s play with ${finalChar}!`, 'isa');
    onComplete(finalName, finalChar);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col justify-between text-slate-900">
      <AnimatePresence mode="wait">
        <motion.div
          key={scene.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className={`absolute inset-0 bg-gradient-to-b ${scene.bg}`}
        />
      </AnimatePresence>

      <MagicalEffectsLayer variant="world" />

      {/* Top Bar */}
      <div className="relative z-20 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-4 py-1.5 rounded-full shadow">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span className="font-hero text-sm text-slate-800">
            Cartoon Episode • {scene.id} / {CARTOON_SCENES.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => speakCurrent()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/90 hover:bg-white text-sky-700 text-sm font-extrabold shadow cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            Listen
          </button>
          <button
            onClick={() => {
              soundEngine.playSfx('click');
              soundEngine.stopSpeech();
              onSkip();
            }}
            className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-slate-900 text-white hover:bg-slate-800 text-sm font-extrabold shadow cursor-pointer"
          >
            Skip
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cartoon Stage */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-6 text-center max-w-2xl mx-auto">
        <motion.div
          key={`char-${scene.id}`}
          initial={{ scale: 0.5, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', bounce: 0.6 }}
          className="mb-3"
        >
          <CharacterSprite
            character={scene.speaker}
            mood={scene.mood}
            speaking={speaking}
            size={180}
            label={scene.speakerLabel}
            onClick={() => speakCurrent()}
          />
        </motion.div>

        {/* Cartoon Speech Bubble */}
        <motion.div
          key={`bubble-${scene.id}`}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative bg-white rounded-[2rem] px-7 py-5 shadow-2xl border-4 border-amber-300 max-w-xl"
        >
          <div className="text-xs font-extrabold uppercase text-amber-600 mb-1">
            {scene.speakerLabel} says:
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
            &ldquo;{scene.line}&rdquo;
          </p>
        </motion.div>

        {scene.id === CARTOON_SCENES.length ? (
          <motion.form
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onSubmit={handleStart}
            className="mt-5 w-full max-w-md bg-white/95 rounded-3xl p-5 shadow-2xl border-4 border-sky-300"
          >
            <div className="flex flex-wrap justify-center gap-2 mb-2">
              {['Isa', 'Anu', 'Aadi', 'Mia', 'Sam'].map((n) => (
                <button key={n} type="button" onClick={() => setNameInput(n)} className={`px-4 py-2 rounded-full text-lg font-black cursor-pointer ${nameInput === n ? 'bg-amber-400' : 'bg-sky-100'}`}>{n}</button>
              ))}
            </div>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your Name (e.g. Isa, Maya, Leo)..."
              maxLength={24}
              className="w-full px-4 py-3 rounded-2xl border-2 border-sky-200 focus:border-sky-500 focus:outline-none text-lg font-bold mb-2.5 text-center"
              autoFocus
            />
            <input
              type="text"
              value={charNameInput}
              onChange={(e) => setCharNameInput(e.target.value)}
              placeholder="Friend Name (Milo)"
              maxLength={20}
              className="w-full px-4 py-2 rounded-2xl border-2 border-slate-200 focus:border-sky-500 focus:outline-none text-sm font-bold mb-3.5 text-center"
            />
            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-white font-hero text-2xl shadow-lg cursor-pointer hover:scale-105 transition"
            >
              LET&apos;S PLAY!
            </button>
          </motion.form>
        ) : (
          <button
            onClick={nextScene}
            className="mt-6 flex items-center gap-2 px-9 py-4 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white font-hero text-2xl shadow-xl cursor-pointer hover:scale-105 transition"
          >
            NEXT!
            <ArrowRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Scene Dots */}
      <div className="relative z-20 flex items-center justify-center gap-2 pb-6">
        {CARTOON_SCENES.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => {
              setSceneIdx(idx);
              speakCurrent(idx);
            }}
            className={`h-3 rounded-full transition-all cursor-pointer ${
              idx === sceneIdx ? 'w-9 bg-white shadow' : 'w-3 bg-white/50'
            }`}
            aria-label={`Scene ${s.id}`}
          />
        ))}
      </div>
    </div>
  );
};
