import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Award, Lock, Sparkles } from 'lucide-react';
import { STICKERS } from '../data/worlds';
import { Profile } from '../types/game';
import { MeadowBackdrop } from './MeadowBackdrop';
import { soundEngine } from '../audio/soundEngine';

interface StickerAlbumScreenProps {
  profile: Profile;
  unlockedIds: string[];
  onBackHome: () => void;
}

export const StickerAlbumScreen: React.FC<StickerAlbumScreenProps> = ({
  profile,
  unlockedIds,
  onBackHome,
}) => {
  const [openedId, setOpenedId] = useState<string | null>(null);
  const allUnlocked = new Set([profile.pet_sticker, ...unlockedIds]);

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

        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 font-extrabold text-rose-700 shadow">
          <Award className="w-4 h-4" />
          {allUnlocked.size} / {STICKERS.length} Stickers
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-5">
        <div className="rounded-3xl bg-white/90 p-6 shadow-xl mb-6">
          <h1 className="font-display text-3xl font-bold text-slate-900">
            {profile.name}&apos;s Magical Sticker Album
          </h1>
          <p className="text-slate-600 font-semibold mt-1">
            Tap any unlocked sticker to pop it open with sparkles! Complete worlds &amp; practice speaking to unlock them all!
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
          {STICKERS.map((sticker) => {
            const unlocked = allUnlocked.has(sticker.id);
            const isOpened = openedId === sticker.id;
            return (
              <motion.button
                key={sticker.id}
                whileHover={unlocked ? { scale: 1.05, rotate: 2 } : {}}
                animate={isOpened ? { scale: [1, 1.12, 1], rotate: [-4, 4, 0] } : {}}
                onClick={() => {
                  if (!unlocked) {
                    soundEngine.playSfx('wrong');
                    return;
                  }
                  soundEngine.playSfx('sticker');
                  setOpenedId(sticker.id);
                  soundEngine.speak(`${sticker.name}! ${sticker.description}`, 'milo');
                }}
                className={`rounded-3xl p-5 text-center shadow-lg border-4 transition cursor-pointer ${
                  unlocked
                    ? 'bg-white border-amber-200'
                    : 'bg-slate-200/75 border-slate-300 opacity-70'
                }`}
              >
                <div
                  className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-white font-display font-bold text-3xl shadow-md mb-3"
                  style={{ backgroundColor: unlocked ? sticker.color : '#94a3b8' }}
                >
                  {unlocked ? <Sparkles className="w-9 h-9" /> : <Lock className="w-8 h-8" />}
                </div>
                <div className="font-display font-bold text-slate-900">{sticker.name}</div>
                <div className="text-[11px] font-bold uppercase text-slate-400 mt-0.5">{sticker.category}</div>
                <p className="text-xs text-slate-600 mt-1.5">{sticker.description}</p>
              </motion.button>
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
};
