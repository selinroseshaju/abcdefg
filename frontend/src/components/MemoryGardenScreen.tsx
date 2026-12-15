import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Sprout, Sparkles, CheckCircle2, Eye } from 'lucide-react';
import { MemoryItem, Profile } from '../types/game';
import { reviewMemoryApi } from '../services/api';
import { MeadowBackdrop } from './MeadowBackdrop';
import { soundEngine } from '../audio/soundEngine';

interface MemoryGardenScreenProps {
  profile: Profile;
  items: MemoryItem[];
  onRefreshState: () => Promise<void>;
  onBackHome: () => void;
}

function PlantIllustration({ level }: { level: number }) {
  if (level <= 1) {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 mx-auto">
        <ellipse cx="40" cy="66" rx="22" ry="6" fill="#92400e" />
        <ellipse cx="40" cy="58" rx="8" ry="10" fill="#d97706" />
        <path d="M40 48 Q45 38 52 40 Q46 48 40 48 Z" fill="#84cc16" />
      </svg>
    );
  }
  if (level === 2) {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 mx-auto">
        <ellipse cx="40" cy="68" rx="22" ry="6" fill="#92400e" />
        <rect x="38" y="38" width="4" height="28" rx="2" fill="#16a34a" />
        <ellipse cx="30" cy="44" rx="10" ry="6" transform="rotate(-25 30 44)" fill="#4ade80" />
        <ellipse cx="50" cy="40" rx="10" ry="6" transform="rotate(25 50 40)" fill="#22c55e" />
      </svg>
    );
  }
  if (level === 3) {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 mx-auto">
        <ellipse cx="40" cy="68" rx="22" ry="6" fill="#92400e" />
        <rect x="38" y="34" width="4" height="32" fill="#16a34a" />
        <circle cx="40" cy="28" r="10" fill="#f472b6" />
        <circle cx="30" cy="34" r="8" fill="#fb7185" />
        <circle cx="50" cy="34" r="8" fill="#fb7185" />
        <circle cx="40" cy="32" r="5" fill="#fde047" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className="w-16 h-16 mx-auto">
      <ellipse cx="40" cy="68" rx="24" ry="6" fill="#92400e" />
      <rect x="35" y="38" width="10" height="28" rx="3" fill="#78350f" />
      <circle cx="40" cy="28" r="20" fill="#16a34a" />
      <circle cx="28" cy="34" r="13" fill="#22c55e" />
      <circle cx="52" cy="34" r="13" fill="#4ade80" />
      <circle cx="40" cy="22" r="4" fill="#fde047" />
    </svg>
  );
}

export const MemoryGardenScreen: React.FC<MemoryGardenScreenProps> = ({
  profile,
  items,
  onRefreshState,
  onBackHome,
}) => {
  const [activeItem, setActiveItem] = useState<MemoryItem | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleCheckRecall = async (quality: number) => {
    if (!activeItem) return;
    soundEngine.playSfx(quality >= 3 ? 'coin' : 'boing');
    await reviewMemoryApi(profile.id, activeItem.concept_id, quality);
    await onRefreshState();
    setFeedback(
      quality >= 3
        ? `Your magical plant grew stronger, ${profile.name}!`
        : `We watered this sprout so we can practise it again soon!`
    );
    window.setTimeout(() => {
      setActiveItem(null);
      setRevealed(false);
      setFeedback('');
    }, 1000);
  };

  const getChoices = (target: MemoryItem) => {
    const distractors = items
      .filter((i) => i.concept_id !== target.concept_id)
      .map((i) => i.answer);
    const fallbacks = ['Apple', '5', 'Green', 'Owl', 'Star', 'Rainbow'];
    const pool = Array.from(new Set([...distractors, ...fallbacks])).filter(
      (a) => a.toLowerCase() !== target.answer.toLowerCase()
    );
    const picks = [target.answer, ...pool.slice(0, 3)];
    return picks.sort((a, b) => a.localeCompare(b));
  };

  return (
    <div className="min-h-screen relative pb-14">
      <MeadowBackdrop softOverlay />
      <div className="relative z-20">
      <header className="max-w-6xl mx-auto px-5 pt-5 pb-4 flex items-center justify-between">
        <button
          onClick={() => {
            soundEngine.playSfx('click');
            onBackHome();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white font-extrabold text-slate-800 shadow cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Meadow
        </button>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 font-extrabold text-emerald-800 shadow">
          <Sprout className="w-4 h-4" />
          {profile.name}&apos;s Memory Garden
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-5">
        <div className="rounded-3xl bg-white/85 backdrop-blur-md p-6 shadow-xl mb-6">
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Grow Your Knowledge Trees (Active Recall &amp; Spaced Repetition)
          </h1>
          <p className="text-slate-600 font-semibold mt-1">
            Concepts you remember grow into giant trees! Small sprouts need watering through active recall practice.
          </p>
        </div>

        {activeItem && (
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-3xl bg-white border-4 border-emerald-300 p-6 shadow-2xl mb-6 max-w-2xl mx-auto text-center"
          >
            <div className="text-xs font-extrabold uppercase text-emerald-600 mb-1">
              {activeItem.topic} • Active Recall (Answer hidden first!)
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">{activeItem.prompt}</h2>

            {!revealed ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {getChoices(activeItem).map((choice, idx) => (
                    <button
                      key={choice}
                      onClick={() => {
                        if (choice === activeItem.answer) {
                          soundEngine.speak(`Bravo ${profile.name}! ${activeItem.answer} is right!`, 'isa');
                          handleCheckRecall(5);
                        } else {
                          soundEngine.playSfx('boing');
                          setFeedback(`Almost! Try another colourful button!`);
                        }
                      }}
                      style={{ backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899'][idx % 4] }}
                      className="py-4 px-4 rounded-2xl text-white font-hero text-xl shadow-md cursor-pointer hover:scale-105 transition"
                    >
                      {choice}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setRevealed(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> Show Answer to Review
                </button>
              </div>
            ) : (
              <div>
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 font-display text-2xl font-bold text-amber-900 mb-4">
                  {activeItem.answer}
                </div>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => handleCheckRecall(2)}
                    className="px-5 py-2.5 rounded-full bg-rose-100 text-rose-800 font-bold cursor-pointer"
                  >
                    Need More Practice
                  </button>
                  <button
                    onClick={() => handleCheckRecall(5)}
                    className="px-5 py-2.5 rounded-full bg-emerald-500 text-white font-bold cursor-pointer"
                  >
                    I Remembered!
                  </button>
                </div>
              </div>
            )}

            {feedback && <p className="mt-3 text-sm font-extrabold text-emerald-700">{feedback}</p>}
          </motion.div>
        )}

        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {items.map((item) => {
            const stageLabel =
              item.mastery_level >= 4
                ? 'Mastered Tree'
                : item.mastery_level === 3
                ? 'Blooming Flower'
                : item.mastery_level === 2
                ? 'Growing Sprout'
                : 'Needs Care (Seed)';

            return (
              <motion.div
                key={item.concept_id}
                whileHover={{ y: -4 }}
                className="rounded-3xl bg-white p-5 shadow-lg border-2 border-emerald-100 text-center flex flex-col justify-between"
              >
                <div>
                  <span
                    className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-extrabold mb-2 ${
                      item.due ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {stageLabel} {item.due ? '• Water Now' : ''}
                  </span>
                  <PlantIllustration level={item.mastery_level} />
                  <h3 className="font-display font-bold text-slate-900 text-base mt-2">{item.topic}</h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.prompt}</p>
                </div>

                <button
                  onClick={() => {
                    soundEngine.playSfx('click');
                    soundEngine.speak(item.prompt, 'milo');
                    setActiveItem(item);
                    setRevealed(false);
                    setFeedback('');
                  }}
                  className="mt-4 w-full py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {item.mastery_level >= 4 ? <CheckCircle2 className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  Practise Recall
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
};
