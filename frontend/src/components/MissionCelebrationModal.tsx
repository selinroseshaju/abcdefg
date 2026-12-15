import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Star, RotateCcw, ArrowRight, Award, Coins, Gem } from 'lucide-react';
import { CharacterSprite } from './characters/CharacterSprite';
import { STICKERS } from '../data/worlds';
import { soundEngine } from '../audio/soundEngine';

interface MissionCelebrationModalProps {
  explorerName: string;
  characterName: string;
  missionTitle: string;
  nextLevelLabel?: string;
  starsEarned: number;
  newlyUnlockedStickers: string[];
  onReplay: () => void;
  onNextAdventure: () => void;
}

export const MissionCelebrationModal: React.FC<MissionCelebrationModalProps> = ({
  explorerName,
  characterName,
  missionTitle,
  nextLevelLabel,
  starsEarned,
  newlyUnlockedStickers,
  onReplay,
  onNextAdventure,
}) => {
  const coinsEarned = starsEarned * 10;

  useEffect(() => {
    soundEngine.playSfx('partyHorn');
    soundEngine.playSfx('boing');
    window.setTimeout(() => soundEngine.playSfx('coin'), 160);
    window.setTimeout(() => soundEngine.playSfx('applause'), 250);
    window.setTimeout(() => soundEngine.playSfx('giggle'), 400);

    confetti({ particleCount: 120, spread: 95, origin: { x: 0.2, y: 0.65 } });
    confetti({ particleCount: 120, spread: 95, origin: { x: 0.8, y: 0.65 } });
    window.setTimeout(() => {
      confetti({ particleCount: 140, spread: 130, origin: { x: 0.5, y: 0.45 } });
    }, 300);

    soundEngine.speak(
      `YAAAAY ${explorerName}! YOU DID IT! You won ${coinsEarned} golden coins!`,
      'isa'
    );
  }, [explorerName, coinsEarned]);

  const nextRef = React.useRef(onNextAdventure);
  nextRef.current = onNextAdventure;
  useEffect(() => {
    const t = window.setTimeout(() => nextRef.current(), 6000);
    return () => window.clearTimeout(t);
  }, []);

  const unlockedDefs = STICKERS.filter((s) => newlyUnlockedStickers.includes(s.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.68, opacity: 0, rotate: -4 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', bounce: 0.58 }}
        className="w-full max-w-lg rounded-[2.4rem] bg-gradient-to-b from-amber-50 via-white to-sky-50 border-4 border-amber-400 p-7 text-center shadow-2xl relative overflow-hidden"
      >
        {/* Flying Animated Coins */}
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ y: 90, x: (i - 1.5) * 45, opacity: 1, scale: 0.8 }}
            animate={{ y: -140, x: (i - 1.5) * 70, opacity: 0, scale: 1.25 }}
            transition={{ duration: 1.2, delay: i * 0.12, repeat: Infinity, repeatDelay: 1.4 }}
            className="absolute left-1/2 top-1/2 w-8 h-8 rounded-full bg-amber-400 border-2 border-white shadow flex items-center justify-center font-hero text-xs text-amber-950 pointer-events-none"
          >
            +10
          </motion.div>
        ))}

        <div className="flex justify-center items-end gap-2 -mt-4 mb-1">
          <CharacterSprite character="isa" mood="dancing" size={120} label="ISA" />
          <CharacterSprite character="milo" mood="jumping" size={115} label={characterName} />
        </div>

        <h2 className="font-hero text-3xl sm:text-4xl text-amber-500 drop-shadow-sm mt-1 tracking-wide">
          YAAAAY! YOU DID IT! 🎉
        </h2>
        <p className="text-slate-700 font-extrabold text-base mt-1">
          {explorerName} beat <span className="text-sky-600">{missionTitle}</span>!
        </p>

        {/* Coins + Gems + Stars */}
        <div className="flex items-center justify-center gap-3 my-4 flex-wrap">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.15 }}
            className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-amber-400 text-slate-950 font-hero text-lg shadow-lg"
          >
            <Coins className="w-5 h-5" />
            +{coinsEarned} COINS
          </motion.div>

          <div className="flex items-center gap-1 px-4 py-2 rounded-full bg-violet-100 text-violet-800 font-extrabold text-sm">
            <Gem className="w-4 h-4" /> +1 Gem
          </div>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((idx) => (
              <motion.div
                key={idx}
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: idx <= starsEarned ? 1.15 : 0.85, rotate: 0 }}
                transition={{ delay: idx * 0.14, type: 'spring' }}
              >
                <Star
                  className={`w-9 h-9 ${
                    idx <= starsEarned
                      ? 'fill-amber-400 text-amber-500 drop-shadow'
                      : 'text-slate-300'
                  }`}
                />
              </motion.div>
            ))}
          </div>
        </div>

        {nextLevelLabel && (
          <div className="mb-4 px-4 py-2 rounded-2xl bg-sky-100 text-sky-900 font-extrabold text-sm">
            Unlocked Next: {nextLevelLabel}
          </div>
        )}

        {unlockedDefs.length > 0 && (
          <div className="mb-4 p-3 rounded-2xl bg-amber-100/90 border-2 border-amber-300">
            <div className="flex items-center justify-center gap-1.5 text-amber-900 font-extrabold text-xs uppercase mb-0.5">
              <Award className="w-4 h-4" />
              Badge Unlocked!
            </div>
            {unlockedDefs.map((s) => (
              <div key={s.id} className="font-display font-bold text-base text-amber-950">
                {s.name}
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-3 justify-center">
          <button
            onClick={() => {
              soundEngine.playSfx('boing');
              onReplay();
            }}
            className="flex items-center gap-2 px-5 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-base cursor-pointer transition"
          >
            <RotateCcw className="w-5 h-5" />
            Replay
          </button>
          <button
            onClick={() => {
              soundEngine.playSfx('levelUnlock');
              onNextAdventure();
            }}
            className="flex items-center gap-2 px-9 py-3.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:brightness-105 text-white font-hero text-xl shadow-xl cursor-pointer transition hover:scale-105"
          >
            CONTINUE
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
