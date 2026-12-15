import React, { useEffect, useState } from 'react';
import { ArrowLeft, HelpCircle, Volume2, VolumeX, Star, Coins, Gem, Target } from 'lucide-react';
import { CharacterMood, Profile, WorldConfig } from '../../types/game';
import { CharacterSprite } from '../characters/CharacterSprite';
import { MagicalEffectsLayer } from '../effects/MagicalEffectsLayer';
import { MeadowBackdrop } from '../MeadowBackdrop';
import { soundEngine } from '../../audio/soundEngine';

interface WorldLayoutProps {
  world: WorldConfig;
  profile: Profile;
  activeMissionIdx: number;
  onSelectMission: (idx: number) => void;
  dialogue: string;
  mood: CharacterMood;
  hintText: string;
  onExit: () => void;
  children: React.ReactNode;
}

export const WorldLayout: React.FC<WorldLayoutProps> = ({
  world,
  profile,
  activeMissionIdx,
  onSelectMission,
  dialogue,
  mood,
  hintText,
  onExit,
  children,
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [soundMuted, setSoundMuted] = useState(soundEngine.muted);

  useEffect(() => {
    const unsub = soundEngine.onSpeakingChange(setSpeaking);
    soundEngine.startMusic(world.id);
    return () => {
      unsub();
    };
  }, [world.id]);

  const toggleSound = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    soundEngine.setSettings({ muted: next });
    if (!next) {
      soundEngine.markUserInteraction();
      soundEngine.playSfx('boing');
    }
  };

  const coins = profile.stars * 10;
  const gems = Math.max(1, Math.floor(profile.stars / 2));

  return (
    <div className="min-h-screen relative overflow-hidden pb-12">
      {/* Unified Moving Meadow Theme Backdrop */}
      <MeadowBackdrop softOverlay />

      <MagicalEffectsLayer variant="world" />

      {/* Top Bar */}
      <header className="relative z-20 max-w-6xl mx-auto px-4 pt-4 pb-3 flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => {
            soundEngine.playSfx('click');
            soundEngine.stopSpeech();
            onExit();
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/95 hover:bg-white text-slate-800 font-extrabold text-sm shadow-lg cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Adventure Map
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          {world.missions.map((m, idx) => (
            <button
              key={m.id}
              onClick={() => {
                soundEngine.playSfx('boing');
                onSelectMission(idx);
              }}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer ${
                activeMissionIdx === idx
                  ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 scale-105 ring-2 ring-white'
                  : 'bg-white/90 hover:bg-white text-slate-800'
              }`}
            >
              Level {idx + 1}: {m.title}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={toggleSound}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold shadow cursor-pointer ${
              soundMuted ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
            }`}
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {soundMuted ? 'Sound OFF' : 'Sound ON'}
          </button>

          <button
            onClick={() => {
              soundEngine.playSfx('giggle');
              soundEngine.speak(hintText, world.character);
            }}
            className="flex items-center gap-1 px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-extrabold shadow cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            Hint
          </button>

          <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-400 text-slate-950 font-extrabold text-sm shadow">
            <Coins className="w-4 h-4" />
            {coins}
          </div>

          <div className="flex items-center gap-1 px-3 py-2 rounded-full bg-violet-100 text-violet-800 font-extrabold text-sm shadow">
            <Gem className="w-4 h-4" />
            {gems}
          </div>

          <div className="flex items-center gap-1 px-3 py-2 rounded-full bg-white/95 text-amber-600 font-extrabold text-sm shadow">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            {profile.stars}
          </div>
        </div>
      </header>

      {/* Cartoon Companion Dialogue Banner */}
      <div className="relative z-20 max-w-5xl mx-auto px-4 mb-5">
        <div className="rounded-[2rem] bg-white/95 backdrop-blur-md border-4 border-white shadow-xl px-5 py-3 flex items-center gap-4">
          <CharacterSprite
            character={world.character}
            mood={mood}
            speaking={speaking}
            size={88}
            accentColor={world.accentColor}
            onClick={() => {
              soundEngine.playSfx('giggle');
              soundEngine.speak(dialogue, world.character);
            }}
          />
          <div className="flex-1">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: world.accentColor }}>
                Chapter {world.number}: {world.title} • Level {activeMissionIdx + 1} of {world.missions.length} (Tap friend!)
              </div>
              <div className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                <Target className="w-3.5 h-3.5" />
                Goal: {world.missions[activeMissionIdx]?.description}
              </div>
            </div>
            <p className="font-display text-lg sm:text-xl font-bold text-slate-800 leading-snug mt-0.5">
              &ldquo;{dialogue}&rdquo;
            </p>
          </div>
          <div className="hidden sm:block">
            <CharacterSprite
              character={activeMissionIdx % 2 === 0 ? 'mochi-bear' : 'boba-duck'}
              mood="happy"
              size={72}
              onClick={() => {
                soundEngine.playSfx('giggle');
                soundEngine.speak(`You got this ${profile.name}!`, 'mochi-bear');
              }}
            />
          </div>
        </div>
      </div>

      {/* Interactive Activity Area */}
      <main className="relative z-20 max-w-5xl mx-auto px-4">{children}</main>
    </div>
  );
};
