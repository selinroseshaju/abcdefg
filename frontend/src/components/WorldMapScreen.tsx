import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, CheckCircle2, Sparkles, Star, Unlock, Coins, Gem } from 'lucide-react';
import { WORLDS } from '../data/worlds';
import { MissionProgressItem, Profile, WorldId } from '../types/game';
import { CharacterSprite } from './characters/CharacterSprite';
import { CrystalScene3D } from './three/CrystalScene3D';
import { ChapterCardArt } from './ChapterCardArt';
import { MagicalEffectsLayer } from './effects/MagicalEffectsLayer';
import { MeadowBackdrop } from './MeadowBackdrop';
import { soundEngine } from '../audio/soundEngine';

interface WorldMapScreenProps {
  profile: Profile;
  progress: MissionProgressItem[];
  onSelectWorld: (worldId: WorldId) => void;
  onBackHome: () => void;
}

export const WorldMapScreen: React.FC<WorldMapScreenProps> = ({
  profile,
  progress,
  onSelectWorld,
  onBackHome,
}) => {
  const [freePlayUnlocked, setFreePlayUnlocked] = useState(true);

  const completedWorldsCount = WORLDS.filter((w) =>
    progress.some((p) => p.world_id === w.id && p.completed)
  ).length;

  const isWorldUnlocked = (idx: number) => {
    if (freePlayUnlocked || idx === 0) return true;
    const prevWorld = WORLDS[idx - 1];
    return progress.some((p) => p.world_id === prevWorld.id && p.completed);
  };

  return (
    <div className="min-h-screen relative pb-14">
      <MeadowBackdrop softOverlay />
      <MagicalEffectsLayer variant="world" />
      <div className="relative z-20">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-5 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => {
            soundEngine.playSfx('click');
            onBackHome();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 hover:bg-white text-slate-800 font-extrabold shadow cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Meadow
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playSfx('click');
              setFreePlayUnlocked((v) => !v);
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold shadow cursor-pointer transition ${
              freePlayUnlocked ? 'bg-emerald-600 text-white' : 'bg-white/85 text-slate-700'
            }`}
          >
            {freePlayUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {freePlayUnlocked ? 'All 7 Worlds Open (Explorer Mode)' : 'Story Unlock Order'}
          </button>

          <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-400 text-slate-950 font-extrabold shadow">
            <Coins className="w-4 h-4" />
            {profile.stars * 10} Coins
          </div>

          <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-violet-100 text-violet-800 font-extrabold shadow">
            <Gem className="w-4 h-4" />
            {Math.max(1, Math.floor(profile.stars / 2))} Gems
          </div>

          <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/90 text-amber-600 font-extrabold shadow">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            {profile.stars} Stars
          </div>
        </div>
      </header>

      {/* Hero Map Banner with 3D Crystal of Knowledge */}
      <section className="max-w-7xl mx-auto px-5 mb-6">
        <div className="rounded-[2rem] bg-white/75 backdrop-blur-md border-2 border-white shadow-xl p-5 sm:p-7 grid md:grid-cols-3 items-center gap-4">
          <div className="md:col-span-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              {profile.name.toUpperCase()}&apos;S KINGDOM MAP
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Explore the Seven Magical Lands
            </h1>
            <p className="text-slate-600 font-semibold mt-1">
              {profile.character_name}: &ldquo;We&apos;ve restored {completedWorldsCount} of 7 Crystal Shards,{' '}
              {profile.name}! Pick a glowing land to play &amp; learn!&rdquo;
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-extrabold">
                Daily Mission: Practice 1 Voice Word &amp; 1 World Activity
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                Age Difficulty: {profile.age_group} Years
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <CrystalScene3D restoredCount={Math.max(1, completedWorldsCount)} shattered={false} heightClass="h-44" />
            <span className="text-xs font-extrabold text-slate-600 -mt-2">
              Crystal Shards Restored: {completedWorldsCount} / 7
            </span>
          </div>
        </div>
      </section>

      {/* 7 Worlds Grid */}
      <section className="max-w-7xl mx-auto px-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {WORLDS.map((world, idx) => {
          const unlocked = isWorldUnlocked(idx);
          const doneMissions = progress.filter((p) => p.world_id === world.id && p.completed).length;
          const worldStars = progress
            .filter((p) => p.world_id === world.id)
            .reduce((acc, m) => acc + m.stars_earned, 0);

          return (
            <motion.div
              key={world.id}
              whileHover={unlocked ? { y: -6, scale: 1.015 } : {}}
              className={`rounded-[1.8rem] overflow-hidden bg-white shadow-xl border-2 transition flex flex-col ${
                unlocked ? 'border-white cursor-pointer' : 'border-slate-300 opacity-75'
              }`}
              onClick={() => {
                if (!unlocked) {
                  soundEngine.playSfx('wrong');
                  soundEngine.speak(`Complete World ${idx} first, or toggle Explorer Mode at the top!`, 'milo');
                  return;
                }
                soundEngine.playSfx('click');
                onSelectWorld(world.id);
              }}
            >
              <div className="relative h-48 overflow-hidden">
                <ChapterCardArt worldId={world.id} />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent pointer-events-none" />

                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-extrabold shadow">
                  Chapter {world.number}
                </div>

                {!unlocked ? (
                  <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-slate-900/80 text-white text-xs font-extrabold flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> Locked
                  </div>
                ) : doneMissions >= world.missions.length ? (
                  <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Restored!
                  </div>
                ) : null}

                <div className="absolute bottom-2 left-4 right-4 text-white pointer-events-none">
                  <h2 className="font-hero text-xl leading-tight drop-shadow">{world.title}</h2>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <p className="text-sm text-slate-600 font-semibold">{world.subtitle}</p>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-24 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, (doneMissions / world.missions.length) * 100)}%`,
                          backgroundColor: world.accentColor,
                        }}
                      />
                    </div>
                    <span className="text-xs font-extrabold text-slate-500">{doneMissions}/{world.missions.length}</span>
                  </div>

                  <span className="flex items-center gap-1 text-xs font-extrabold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    {worldStars}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </section>
      </div>
    </div>
  );
};
