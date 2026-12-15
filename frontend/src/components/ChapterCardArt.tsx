import React from 'react';
import { motion } from 'framer-motion';
import { WorldId } from '../types/game';
import { CharacterSprite } from './characters/CharacterSprite';
import { PictureCardArt } from './PictureCardArt';

interface ChapterCardArtProps {
  worldId: WorldId;
}

function BouncyTile({
  text,
  bg,
  delay = 0,
  rotate = -3,
}: {
  text: string;
  bg: string;
  delay?: number;
  rotate?: number;
}) {
  return (
    <motion.div
      animate={{ y: [0, -8, 0], rotate: [rotate, -rotate, rotate] }}
      transition={{ duration: 2.1, repeat: Infinity, delay, ease: 'easeInOut' }}
      style={{ backgroundColor: bg }}
      className="px-3.5 py-2 rounded-2xl border-[3px] border-white shadow-[0_6px_0_rgba(15,23,42,0.22)] font-hero text-2xl sm:text-3xl text-white leading-none flex items-center justify-center min-w-[48px]"
    >
      {text}
    </motion.div>
  );
}

export const ChapterCardArt: React.FC<ChapterCardArtProps> = ({ worldId }) => {
  if (worldId === 'alphabet-forest') {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 via-teal-400 to-sky-400 p-3 pt-11 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-center gap-2 pt-1">
          <BouncyTile text="A" bg="#ef4444" delay={0} rotate={-5} />
          <PictureCardArt name="Apple" size={48} />
          <BouncyTile text="B" bg="#f59e0b" delay={0.2} rotate={4} />
          <BouncyTile text="C" bg="#3b82f6" delay={0.4} rotate={-4} />
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="px-3 py-1 rounded-full bg-white/95 text-emerald-800 font-hero text-xs sm:text-sm shadow">
            A IS FOR APPLE • ABC
          </span>
          <div className="-mb-3 -mr-1">
            <CharacterSprite character="bibi-bunny" mood="happy" size={62} />
          </div>
        </div>
      </div>
    );
  }

  if (worldId === 'number-kingdom') {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-sky-400 via-blue-400 to-indigo-500 p-3 pt-11 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-center gap-2.5 pt-2">
          <BouncyTile text="1" bg="#f97316" delay={0} rotate={-4} />
          <BouncyTile text="2" bg="#22c55e" delay={0.25} rotate={5} />
          <BouncyTile text="3" bg="#ec4899" delay={0.5} rotate={-3} />
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="px-3 py-1 rounded-full bg-amber-300 text-slate-950 font-hero text-xs sm:text-sm shadow">
            COUNT 1–10 • STARS
          </span>
          <div className="-mb-3 -mr-1">
            <CharacterSprite character="tiko-turtle" mood="excited" size={64} />
          </div>
        </div>
      </div>
    );
  }

  if (worldId === 'maths-cave') {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 p-3 pt-11 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-center gap-1.5 pt-2">
          <BouncyTile text="2" bg="#38bdf8" delay={0} rotate={-4} />
          <BouncyTile text="+" bg="#f59e0b" delay={0.15} rotate={3} />
          <BouncyTile text="3" bg="#10b981" delay={0.3} rotate={-3} />
          <BouncyTile text="5" bg="#ec4899" delay={0.45} rotate={4} />
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="px-3 py-1 rounded-full bg-white/95 text-purple-800 font-hero text-xs sm:text-sm shadow">
            ADD &amp; SUBTRACT!
          </span>
          <div className="-mb-3 -mr-1">
            <CharacterSprite character="mochi-bear" mood="happy" size={64} />
          </div>
        </div>
      </div>
    );
  }

  if (worldId === 'colour-paradise') {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-pink-400 via-rose-400 to-amber-300 p-3 pt-11 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-center gap-2.5 pt-2">
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 1.9, repeat: Infinity }}
            className="w-11 h-11 rounded-full bg-red-500 border-[3px] border-white shadow-lg"
          />
          <motion.div
            animate={{ y: [0, -9, 0], rotate: [0, 12, 0] }}
            transition={{ duration: 2.1, repeat: Infinity }}
            className="w-11 h-11 rounded-xl bg-emerald-400 border-[3px] border-white shadow-lg"
          />
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 2.3, repeat: Infinity }}
            className="w-11 h-11 flex items-center justify-center"
          >
            <svg viewBox="0 0 60 60" className="w-11 h-11 drop-shadow">
              <polygon points="30,4 56,54 4,54" fill="#3b82f6" stroke="#fff" strokeWidth="4" />
            </svg>
          </motion.div>
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="px-3 py-1 rounded-full bg-white/95 text-pink-700 font-hero text-xs sm:text-sm shadow">
            RAINBOW • SHAPES
          </span>
          <div className="-mb-3 -mr-1">
            <CharacterSprite character="luna-fairy" mood="happy" size={64} />
          </div>
        </div>
      </div>
    );
  }

  if (worldId === 'animal-jungle') {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-lime-400 via-emerald-500 to-teal-600 p-3 pt-11 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-center gap-2 pt-2">
          <BouncyTile text="CAT" bg="#f97316" delay={0} rotate={-3} />
          <BouncyTile text="OWL" bg="#f59e0b" delay={0.25} rotate={3} />
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="px-3 py-1 rounded-full bg-amber-300 text-slate-950 font-hero text-xs sm:text-sm shadow">
            ANIMAL SOUNDS!
          </span>
          <div className="-mb-3 -mr-1">
            <CharacterSprite character="professor-owl" mood="happy" size={64} />
          </div>
        </div>
      </div>
    );
  }

  if (worldId === 'underwater-world') {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 via-sky-500 to-blue-700 p-3 pt-11 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-center gap-2 pt-2">
          <BouncyTile text="1" bg="#06b6d4" delay={0} rotate={-4} />
          <BouncyTile text="FISH" bg="#f97316" delay={0.2} rotate={3} />
          <BouncyTile text="6" bg="#ec4899" delay={0.4} rotate={-3} />
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="px-3 py-1 rounded-full bg-white/95 text-cyan-800 font-hero text-xs sm:text-sm shadow">
            OCEAN &amp; FISH!
          </span>
          <div className="-mb-3 -mr-1">
            <CharacterSprite character="captain-splash" mood="excited" size={64} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-amber-400 via-pink-500 to-violet-600 p-3 pt-11 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-center gap-2 pt-2">
        <BouncyTile text="ABC" bg="#ec4899" delay={0} rotate={-4} />
        <BouncyTile text="ART" bg="#3b82f6" delay={0.25} rotate={4} />
      </div>
      <div className="flex items-center justify-between px-1">
        <span className="px-3 py-1 rounded-full bg-white/95 text-violet-800 font-hero text-xs sm:text-sm shadow">
          WORDS • MUSIC • ART
        </span>
        <div className="-mb-3 -mr-1">
          <CharacterSprite character="isa" mood="dancing" size={64} />
        </div>
      </div>
    </div>
  );
};
