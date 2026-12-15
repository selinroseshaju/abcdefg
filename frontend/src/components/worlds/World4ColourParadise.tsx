import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Palette, Sparkles } from 'lucide-react';
import { WORLDS } from '../../data/worlds';
import { CharacterMood, Profile } from '../../types/game';
import { WorldLayout } from './WorldLayout';
import { soundEngine } from '../../audio/soundEngine';

const RAINBOW_BANDS = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Yellow', hex: '#facc15' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Purple', hex: '#a855f7' },
];

interface World4Props {
  profile: Profile;
  missionIdx: number;
  onSelectMission: (idx: number) => void;
  onCompleteMission: (missionId: string, score: number, stars: number, concepts: { concept_id: string; topic: string; prompt: string; answer: string }[]) => void;
  onExit: () => void;
}

export const World4ColourParadise: React.FC<World4Props> = ({
  profile,
  missionIdx,
  onSelectMission,
  onCompleteMission,
  onExit,
}) => {
  const world = WORLDS[3];
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [dialogue, setDialogue] = useState(
    `Oh no, ${profile.name}! Our rainbow turned grey! Tap each colour below to paint the rainbow back to life!`
  );

  // Mission 1: Grey Rainbow Restoration
  const [paintedColors, setPaintedColors] = useState<string[]>([]);

  // Mission 2: Colour Mixing Lab
  const [mixA, setMixA] = useState<string>('Red');
  const [mixB, setMixB] = useState<string>('Yellow');

  // Mission 3: Shape Hole Matching + Funny Rocket Builder
  const [selectedShape, setSelectedShape] = useState<string | null>(null);
  const [matchedShapes, setMatchedShapes] = useState<string[]>([]);

  const getMixedResult = (a: string, b: string) => {
    const pair = [a, b].sort().join('+');
    if (pair === 'Red+Yellow') return { name: 'Orange', hex: '#f97316' };
    if (pair === 'Blue+Yellow') return { name: 'Green', hex: '#22c55e' };
    if (pair === 'Blue+Red') return { name: 'Purple', hex: '#a855f7' };
    return { name: a, hex: RAINBOW_BANDS.find((c) => c.name === a)?.hex || '#ef4444' };
  };

  const mixed = getMixedResult(mixA, mixB);

  const paintBand = (name: string) => {
    if (paintedColors.includes(name)) return;
    soundEngine.playSfx('star');
    const next = [...paintedColors, name];
    setPaintedColors(next);
    soundEngine.speak(`${name}!`, 'luna-fairy');
    setMood('excited');
    if (next.length === RAINBOW_BANDS.length) {
      soundEngine.playSfx('excellent');
      setDialogue(`WOW, ${profile.name}! Look at that shimmering rainbow!`);
      onCompleteMission('col-rainbow', 100, 3, [
        { concept_id: 'col-rainbow-6', topic: 'Colours', prompt: 'Name three colours of the rainbow!', answer: 'Red, Yellow, Blue' },
      ]);
    }
  };

  return (
    <WorldLayout
      world={world}
      profile={profile}
      activeMissionIdx={missionIdx}
      onSelectMission={onSelectMission}
      dialogue={dialogue}
      mood={mood}
      hintText="Tap each colour pot in the palette to bring colours back to the grey rainbow!"
      onExit={onExit}
    >
      {missionIdx === 0 && (
        <div className="rounded-3xl bg-white/95 p-6 shadow-xl text-center">
          <h3 className="font-display text-2xl font-bold text-slate-900 mb-3">
            Restore the Grey Magical Rainbow ({paintedColors.length}/6)
          </h3>

          <svg viewBox="0 0 420 220" className="w-full max-w-md mx-auto my-2">
            {RAINBOW_BANDS.map((band, i) => {
              const r = 175 - i * 20;
              const painted = paintedColors.includes(band.name);
              return (
                <path
                  key={band.name}
                  d={`M ${210 - r} 200 A ${r} ${r} 0 0 1 ${210 + r} 200`}
                  fill="none"
                  stroke={painted ? band.hex : '#cbd5e1'}
                  strokeWidth="18"
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              );
            })}
            <circle cx="55" cy="195" r="24" fill="#ffffff" />
            <circle cx="80" cy="190" r="28" fill="#ffffff" />
            <circle cx="340" cy="190" r="28" fill="#ffffff" />
            <circle cx="365" cy="195" r="24" fill="#ffffff" />
          </svg>

          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {RAINBOW_BANDS.map((band) => {
              const done = paintedColors.includes(band.name);
              return (
                <motion.button
                  key={band.name}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => paintBand(band.name)}
                  className={`px-5 py-3 rounded-full font-extrabold text-white shadow-lg cursor-pointer flex items-center gap-2 ${
                    done ? 'opacity-50 ring-2 ring-amber-400' : ''
                  }`}
                  style={{ backgroundColor: band.hex }}
                >
                  <Palette className="w-4 h-4" />
                  {band.name}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {missionIdx === 3 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-xl border-4 border-amber-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-3xl text-slate-900 mb-4">
            Level 4: Tap the BIGGEST Circle!
          </h3>
          <div className="flex items-center justify-center gap-8 my-6">
            <button
              onClick={() => soundEngine.playSfx('boing')}
              className="w-10 h-10 rounded-full bg-sky-400 cursor-pointer shadow"
              aria-label="Small circle"
            />
            <motion.button
              whileHover={{ scale: 1.08 }}
              onClick={() => {
                soundEngine.playSfx('coin');
                onCompleteMission('col-big', 100, 3, [
                  { concept_id: 'col-biggest', topic: 'Shapes', prompt: 'Which shape is round with zero corners?', answer: 'Circle' },
                ]);
              }}
              className="w-28 h-28 rounded-full bg-pink-500 shadow-xl border-4 border-white cursor-pointer"
              aria-label="Biggest circle"
            />
            <button
              onClick={() => soundEngine.playSfx('boing')}
              className="w-16 h-16 rounded-full bg-emerald-400 cursor-pointer shadow"
              aria-label="Medium circle"
            />
          </div>
        </div>
      )}

      {missionIdx === 1 && (
        <div className="rounded-3xl bg-white/95 p-7 shadow-xl text-center max-w-2xl mx-auto">
          <h3 className="font-display text-2xl font-bold text-slate-900 mb-2">
            Luna&apos;s Magic Colour Mixing Cauldron
          </h3>
          <p className="text-sm text-slate-600 mb-5">Pick two primary colours to see what secondary colour they create!</p>

          <div className="grid grid-cols-3 items-center gap-4 mb-6">
            <div>
              <div className="text-xs font-bold text-slate-500 mb-2">Colour 1</div>
              <div className="flex flex-col gap-2">
                {['Red', 'Blue', 'Yellow'].map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      soundEngine.playSfx('click');
                      setMixA(c);
                    }}
                    className={`py-2 rounded-full font-bold text-white cursor-pointer ${
                      mixA === c ? 'ring-4 ring-slate-900' : 'opacity-80'
                    }`}
                    style={{ backgroundColor: RAINBOW_BANDS.find((r) => r.name === c)?.hex }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <motion.div
              key={mixed.name}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className="flex flex-col items-center"
            >
              <div
                className="w-28 h-28 rounded-full shadow-2xl border-4 border-white flex items-center justify-center text-white font-display font-bold text-xl"
                style={{ backgroundColor: mixed.hex }}
              >
                {mixed.name}
              </div>
              <span className="text-xs font-extrabold text-slate-600 mt-2">
                {mixA} + {mixB} = {mixed.name}
              </span>
            </motion.div>

            <div>
              <div className="text-xs font-bold text-slate-500 mb-2">Colour 2</div>
              <div className="flex flex-col gap-2">
                {['Yellow', 'Blue', 'Red'].map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      soundEngine.playSfx('click');
                      setMixB(c);
                      const res = getMixedResult(mixA, c);
                      soundEngine.speak(`${mixA} plus ${c} makes ${res.name}!`, 'luna-fairy');
                    }}
                    className={`py-2 rounded-full font-bold text-white cursor-pointer ${
                      mixB === c ? 'ring-4 ring-slate-900' : 'opacity-80'
                    }`}
                    style={{ backgroundColor: RAINBOW_BANDS.find((r) => r.name === c)?.hex }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() =>
              onCompleteMission('col-mix', 100, 3, [
                { concept_id: 'col-mix-green', topic: 'Colours', prompt: 'Blue + Yellow makes which colour?', answer: 'Green' },
              ])
            }
            className="px-7 py-3 rounded-full bg-pink-500 hover:bg-pink-600 text-white font-display font-bold text-lg shadow cursor-pointer inline-flex items-center gap-2"
          >
            <Sparkles className="w-5 h-5" />
            Save Colour Discovery
          </button>
        </div>
      )}

      {missionIdx === 2 && (
        <div className="rounded-[2rem] bg-white/95 p-6 shadow-2xl border-4 border-pink-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-2xl sm:text-3xl text-slate-900 mb-2">
            Shape Sorter: Build Luna&apos;s Funny Rocket! ({matchedShapes.length}/3)
          </h3>
          <p className="text-sm font-bold text-slate-600 mb-5">
            1. Tap a colourful shape below • 2. Tap its matching hole to build the rocket!
          </p>

          {/* Shape Pieces */}
          <div className="flex justify-center gap-4 mb-6">
            {[
              { id: 'Triangle', label: 'Triangle Nose', color: '#ec4899' },
              { id: 'Square', label: 'Square Body', color: '#10b981' },
              { id: 'Circle', label: 'Circle Window', color: '#3b82f6' },
            ].map((s) => {
              const placed = matchedShapes.includes(s.id);
              const active = selectedShape === s.id;
              return (
                <motion.button
                  key={s.id}
                  whileHover={!placed ? { scale: 1.08 } : {}}
                  onClick={() => {
                    if (placed) return;
                    soundEngine.playSfx('pickup');
                    setSelectedShape(s.id);
                    soundEngine.speak(`You picked the ${s.id}! Now tap the ${s.id} hole!`, 'luna-fairy');
                  }}
                  className={`p-4 rounded-3xl border-4 cursor-pointer transition ${
                    placed
                      ? 'opacity-35 border-slate-200'
                      : active
                      ? 'border-amber-400 bg-amber-50 scale-105 shadow-lg'
                      : 'border-slate-200 bg-white shadow'
                  }`}
                >
                  <div className="w-14 h-14 mx-auto flex items-center justify-center mb-1">
                    {s.id === 'Circle' && <div className="w-12 h-12 rounded-full bg-blue-500" />}
                    {s.id === 'Square' && <div className="w-12 h-12 rounded-xl bg-emerald-500" />}
                    {s.id === 'Triangle' && (
                      <svg viewBox="0 0 60 60" className="w-12 h-12">
                        <polygon points="30,6 56,54 4,54" fill="#ec4899" />
                      </svg>
                    )}
                  </div>
                  <div className="font-extrabold text-xs text-slate-800">{s.label}</div>
                </motion.button>
              );
            })}
          </div>

          {/* Matching Rocket Holes */}
          <div className="inline-flex flex-col items-center gap-2 p-5 rounded-3xl bg-indigo-50 border-2 border-indigo-200">
            {['Triangle', 'Circle', 'Square'].map((hole) => {
              const filled = matchedShapes.includes(hole);
              return (
                <button
                  key={hole}
                  onClick={() => {
                    if (!selectedShape) {
                      soundEngine.playSfx('boing');
                      soundEngine.speak('Pick a colourful shape above first!', 'luna-fairy');
                      return;
                    }
                    if (selectedShape === hole) {
                      soundEngine.playSfx('coin');
                      const next = [...matchedShapes, hole];
                      setMatchedShapes(next);
                      setSelectedShape(null);
                      if (next.length === 3) {
                        onCompleteMission('col-shapes', 100, 3, [
                          { concept_id: 'shape-rocket', topic: 'Shapes', prompt: 'How many sides does a Triangle have?', answer: '3' },
                        ]);
                      }
                    } else {
                      soundEngine.playSfx('boing');
                      soundEngine.speak(`Oops! That is the ${hole} hole!`, 'luna-fairy');
                    }
                  }}
                  className={`px-8 py-3 rounded-2xl border-4 border-dashed font-hero text-lg cursor-pointer transition ${
                    filled
                      ? 'bg-emerald-500 border-emerald-600 text-white'
                      : 'bg-white border-indigo-300 text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  {filled ? `${hole} Placed!` : `${hole} Hole`}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {missionIdx === 3 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-xl border-4 border-amber-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-3xl text-slate-900 mb-4">
            Level 4: Tap the BIGGEST Circle!
          </h3>
          <div className="flex items-center justify-center gap-8 my-6">
            <button
              onClick={() => soundEngine.playSfx('boing')}
              className="w-10 h-10 rounded-full bg-sky-400 cursor-pointer shadow"
              aria-label="Small circle"
            />
            <motion.button
              whileHover={{ scale: 1.08 }}
              onClick={() => {
                soundEngine.playSfx('coin');
                onCompleteMission('col-big', 100, 3, [
                  { concept_id: 'col-biggest', topic: 'Shapes', prompt: 'Which shape is round with zero corners?', answer: 'Circle' },
                ]);
              }}
              className="w-28 h-28 rounded-full bg-pink-500 shadow-xl border-4 border-white cursor-pointer"
              aria-label="Biggest circle"
            />
            <button
              onClick={() => soundEngine.playSfx('boing')}
              className="w-16 h-16 rounded-full bg-emerald-400 cursor-pointer shadow"
              aria-label="Medium circle"
            />
          </div>
        </div>
      )}
    </WorldLayout>
  );
};
