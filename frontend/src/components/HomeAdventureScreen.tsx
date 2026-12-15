import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, ChevronRight, ChevronLeft, Sprout, Volume2, VolumeX } from 'lucide-react';
import { WORLDS } from '../data/worlds';
import { MissionProgressItem, Profile, WorldId } from '../types/game';
import { ChapterCardArt } from './ChapterCardArt';
import { MagicalEffectsLayer } from './effects/MagicalEffectsLayer';
import { MeadowBackdrop } from './MeadowBackdrop';
import { soundEngine } from '../audio/soundEngine';

interface HomeAdventureScreenProps {
  profile: Profile;
  isNamed?: boolean;
  progress: MissionProgressItem[];
  onStartAdventure: () => void;
  onWatchIntro: () => void;
  onOpenWorld: (worldId: WorldId) => void;
  onNavigate: (screen: 'map' | 'flashcards' | 'memory' | 'stickers' | 'parent') => void;
  onOpenCustomizer: () => void;
  onToggleMute: () => void;
}

export const HomeAdventureScreen: React.FC<HomeAdventureScreenProps> = ({
  profile,
  isNamed = true,
  onStartAdventure,
  onWatchIntro,
  onOpenWorld,
  onNavigate,
  onOpenCustomizer,
  onToggleMute,
}) => {
  // Exact 3-stage animation matching 259879_(1).mp4:
  // Stage 0: Pure realistic Ghibli meadow scene gently breathing
  // Stage 1: Header + Eyebrow + Chunky Headline + Subtitle + Buttons emerge smoothly
  // Stage 2: Bottom CHAPTERS strip & 3 rounded painterly cards glide up
  const [animStage, setAnimStage] = useState<0 | 1 | 2>(0);
  const [cardOffset, setCardOffset] = useState(0);

  useEffect(() => {
    soundEngine.startMusic('menu');
    const t1 = window.setTimeout(() => setAnimStage(1), 350);
    const t2 = window.setTimeout(() => setAnimStage(2), 800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const visibleWorlds = WORLDS.slice(cardOffset, cardOffset + 3);
  const maxOffset = Math.max(0, WORLDS.length - 3);

  const replayMeadowAnimation = () => {
    soundEngine.playSfx('appear');
    setAnimStage(0);
    window.setTimeout(() => setAnimStage(1), 350);
    window.setTimeout(() => setAnimStage(2), 800);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between select-none">
      {/* FULL-BLEED MOVING ANIMATED STUDIO GHIBLI MEADOW SCENE */}
      <MeadowBackdrop />

      <MagicalEffectsLayer variant="meadow" />

      {/* TOP HEADER (Matches reference: Brand+sprout left | Frosted 4-5 item pill center | Clean white pill right) */}
      <motion.header
        initial={{ y: -22, opacity: 0 }}
        animate={animStage >= 1 ? { y: 0, opacity: 1 } : { y: -22, opacity: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-20 flex items-center justify-between gap-3 px-6 sm:px-10 pt-5"
      >
        <button
          onClick={replayMeadowAnimation}
          className="flex items-center gap-1.5 text-white font-display font-bold text-lg sm:text-xl drop-shadow-[0_2px_6px_rgba(0,0,0,0.18)] cursor-pointer hover:opacity-90"
          title="Replay meadow animation"
        >
          <span>Learn with ISA</span>
          <Sprout className="w-5 h-5 text-white" />
        </button>

        <nav className="hidden md:flex items-center gap-1 bg-sky-800/20 backdrop-blur-md border border-white/25 rounded-full px-3 py-1.5 shadow-sm">
          {[
            { label: 'Worlds', target: 'map' as const },
            { label: 'Flashcards', target: 'flashcards' as const },
            { label: 'Chapters', target: 'map' as const },
            { label: 'Garden', target: 'memory' as const },
            { label: 'Our Crew', target: 'stickers' as const },
            { label: 'Parent', target: 'parent' as const },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => {
                soundEngine.playSfx('click');
                onNavigate(item.target);
              }}
              onMouseEnter={() => soundEngine.playSfx('hover')}
              className="px-3.5 py-1 rounded-full text-xs sm:text-sm font-semibold text-white/95 hover:bg-white/20 transition cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400/90 text-slate-950 font-extrabold text-xs shadow">
            <span>🪙 {profile.stars * 10}</span>
          </div>

          <button
            onClick={onToggleMute}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/25 flex items-center justify-center text-white transition cursor-pointer"
            aria-label={profile.muted ? 'Unmute audio' : 'Mute audio'}
          >
            {profile.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => {
              soundEngine.playSfx('click');
              onOpenCustomizer();
            }}
            className="px-5 py-2 rounded-full bg-white hover:bg-amber-50 text-slate-900 font-bold text-xs sm:text-sm shadow-md transition hover:scale-105 cursor-pointer"
          >
            {isNamed ? profile.name : 'Join us'}
          </button>
        </div>
      </motion.header>

      {/* Mobile Nav Strip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={animStage >= 1 ? { opacity: 1 } : { opacity: 0 }}
        className="relative z-20 flex md:hidden justify-center gap-2 px-4 mt-2 flex-wrap"
      >
        {[
          { label: 'Worlds', target: 'map' as const },
          { label: 'Cards', target: 'flashcards' as const },
          { label: 'Garden', target: 'memory' as const },
          { label: 'Our Crew', target: 'stickers' as const },
          { label: 'Parent', target: 'parent' as const },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => onNavigate(item.target)}
            className="px-3 py-1 rounded-full bg-sky-900/25 backdrop-blur-md text-white text-xs font-bold border border-white/25"
          >
            {item.label}
          </button>
        ))}
      </motion.div>

      {/* CENTER HERO TYPOGRAPHY & BUTTONS (Chunky cartoon stacked headline matching reference!) */}
      <motion.section
        initial={{ y: 20, opacity: 0, scale: 0.96 }}
        animate={animStage >= 1 ? { y: 0, opacity: 1, scale: 1 } : { y: 20, opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="relative z-20 flex flex-col items-center text-center px-4 my-auto py-2"
      >
        <p className="font-hero text-white tracking-[0.08em] uppercase text-xs sm:text-sm drop-shadow-[0_2px_4px_rgba(14,116,144,0.35)] mb-1">
          {profile.name.toUpperCase()}&apos;S
        </p>

        <h1 className="font-hero text-white uppercase tracking-wide leading-[0.94] text-4xl sm:text-6xl md:text-[4.25rem] drop-shadow-[0_4px_14px_rgba(14,116,144,0.22)]">
          LEARN
          <span className="block mt-0.5">WITH ISA</span>
        </h1>

        <p className="mt-2.5 max-w-md text-white font-semibold text-xs sm:text-[14px] leading-relaxed drop-shadow-[0_2px_6px_rgba(15,23,42,0.32)]">
          Learn the Ways of the Meadow with {profile.name} &amp; {profile.character_name}! Each chapter is packed with
          play, stories, and wonder.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => {
              soundEngine.playSfx('levelUnlock');
              onStartAdventure();
            }}
            onMouseEnter={() => soundEngine.playSfx('hover')}
            className="px-6 py-2.5 rounded-full bg-white hover:bg-amber-50 text-slate-900 font-bold text-xs sm:text-sm shadow-lg transition hover:scale-105 cursor-pointer"
          >
            {isNamed ? 'Start Adventure' : 'Join us'}
          </button>

          <button
            onClick={() => {
              soundEngine.playSfx('click');
              onWatchIntro();
            }}
            onMouseEnter={() => soundEngine.playSfx('hover')}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-emerald-900/25 hover:bg-emerald-900/35 backdrop-blur-md border border-white/30 text-white font-bold text-xs sm:text-sm shadow-md transition hover:scale-105 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            Watch preview
          </button>
        </div>
      </motion.section>

      {/* BOTTOM CHAPTERS STRIP (Exact 3-card row with crisp white ▶ in bottom-left) */}
      <motion.section
        initial={{ y: 40, opacity: 0 }}
        animate={animStage >= 2 ? { y: 0, opacity: 1 } : { y: 40, opacity: 0 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="relative z-20 w-full max-w-5xl mx-auto px-6 sm:px-8 pb-6"
      >
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-hero text-white uppercase tracking-wider text-sm sm:text-base drop-shadow">
            CHAPTERS
          </h2>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCardOffset((o) => Math.max(0, o - 1))}
                disabled={cardOffset === 0}
                className="w-6 h-6 rounded-full bg-white/20 hover:bg-white/35 disabled:opacity-35 text-white flex items-center justify-center backdrop-blur-sm cursor-pointer"
                aria-label="Previous chapters"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setCardOffset((o) => Math.min(maxOffset, o + 1))}
                disabled={cardOffset >= maxOffset}
                className="w-6 h-6 rounded-full bg-white/20 hover:bg-white/35 disabled:opacity-35 text-white flex items-center justify-center backdrop-blur-sm cursor-pointer"
                aria-label="Next chapters"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => {
                soundEngine.playSfx('click');
                onNavigate('map');
              }}
              className="flex items-center gap-1 text-white/95 hover:text-white text-xs sm:text-sm font-semibold drop-shadow cursor-pointer"
            >
              browse all chapters
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {visibleWorlds.map((world) => (
            <motion.button
              key={world.id}
              whileHover={{ y: -6, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                soundEngine.playSfx('boing');
                onOpenWorld(world.id);
              }}
              onMouseEnter={() => soundEngine.playSfx('hover')}
              className="group relative aspect-[16/10] rounded-3xl overflow-hidden shadow-2xl border-4 border-white/90 cursor-pointer text-left"
            >
              <ChapterCardArt worldId={world.id} />

              {/* Top-left bright Chapter Title & Play Pill so 3-5 yr olds know immediately! */}
              <div className="relative z-10 h-full flex flex-col justify-between p-3 pointer-events-none">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-slate-950/65 backdrop-blur-sm text-white font-hero text-xs sm:text-sm tracking-wide shadow">
                    {world.number}. {world.shortTitle}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg">
                    <Play className="w-4 h-4 fill-slate-950 ml-0.5" />
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </motion.section>
    </div>
  );
};
