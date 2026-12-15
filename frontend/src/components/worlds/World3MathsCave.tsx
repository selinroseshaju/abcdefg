import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Minus, Plus } from 'lucide-react';
import { WORLDS } from '../../data/worlds';
import { CharacterMood, Profile } from '../../types/game';
import { WorldLayout } from './WorldLayout';
import { soundEngine } from '../../audio/soundEngine';

function AppleSVG({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 60 60" className="w-12 h-12 drop-shadow">
      <path d="M30 14 Q35 6 41 10 Q36 16 30 14 Z" fill="#22c55e" />
      <rect x="28" y="9" width="4" height="8" rx="2" fill="#78350f" />
      <path
        d="M30 17 C16 15, 10 28, 14 41 C18 53, 27 54, 30 50 C33 54, 42 53, 46 41 C50 28, 44 15, 30 17 Z"
        fill={id.startsWith('left') ? '#ef4444' : '#f97316'}
      />
    </svg>
  );
}

interface World3Props {
  profile: Profile;
  missionIdx: number;
  onSelectMission: (idx: number) => void;
  onCompleteMission: (missionId: string, score: number, stars: number, concepts: { concept_id: string; topic: string; prompt: string; answer: string }[]) => void;
  onExit: () => void;
}

export const World3MathsCave: React.FC<World3Props> = ({
  profile,
  missionIdx,
  onSelectMission,
  onCompleteMission,
  onExit,
}) => {
  const world = WORLDS[2];
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [dialogue, setDialogue] = useState(
    `Welcome to Maths Magic Cave, ${profile.name}! Drag or tap the apples into the crystal bowl to add 2 + 3!`
  );

  // Mission 1: Visual Addition (2 + 3 = 5, or 4 + 3 for older)
  const leftCount = profile.age_group >= 7 ? 4 : 2;
  const rightCount = 3;
  const [bowlApples, setBowlApples] = useState<string[]>([]);
  const targetSum = leftCount + rightCount;

  // Mission 2: Visual Subtraction + Number Line
  const [gems, setGems] = useState<number[]>([1, 2, 3, 4, 5, 6]);
  const [hopPos, setHopPos] = useState(2);

  // Mission 3: Sorting & Word Problem
  const [sortedStars, setSortedStars] = useState(0);

  const addAppleToBowl = (id: string) => {
    if (bowlApples.includes(id)) return;
    soundEngine.playSfx('pickup');
    const next = [...bowlApples, id];
    setBowlApples(next);
    soundEngine.speak(String(next.length), 'tiko-turtle');
    if (next.length === targetSum) {
      setMood('excited');
      setDialogue(`${leftCount} + ${rightCount} = ${targetSum}! Now tap ${targetSum} below to lock the treasure!`);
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
      hintText="Tap each apple in the baskets to move it into the glowing bowl, then count the total!"
      onExit={onExit}
    >
      {missionIdx === 0 && (
        <div className="rounded-3xl bg-white/95 p-6 shadow-xl text-center">
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
            Visual Addition: {leftCount} + {rightCount} = ?
          </h3>
          <p className="text-sm text-slate-600 mb-5">Tap every apple to bring them together into the Crystal Bowl!</p>

          <div className="grid sm:grid-cols-3 gap-4 items-center mb-6">
            {/* Left Basket */}
            <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-200">
              <div className="text-xs font-extrabold text-rose-700 mb-2">Basket A ({leftCount})</div>
              <div className="flex flex-wrap justify-center gap-2 min-h-[60px]">
                {Array.from({ length: leftCount }).map((_, i) => {
                  const id = `left-${i}`;
                  if (bowlApples.includes(id)) return null;
                  return (
                    <motion.button
                      key={id}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => addAppleToBowl(id)}
                      className="cursor-pointer"
                    >
                      <AppleSVG id={id} />
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Center Crystal Bowl */}
            <div className="p-5 rounded-3xl bg-gradient-to-b from-indigo-100 to-purple-100 border-4 border-purple-300 shadow-inner">
              <div className="text-xs font-extrabold uppercase text-purple-700 mb-2">
                Crystal Bowl Total: {bowlApples.length}
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 min-h-[72px]">
                {bowlApples.map((id) => (
                  <motion.div key={id} initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <AppleSVG id={id} />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right Basket */}
            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200">
              <div className="text-xs font-extrabold text-amber-700 mb-2">Basket B ({rightCount})</div>
              <div className="flex flex-wrap justify-center gap-2 min-h-[60px]">
                {Array.from({ length: rightCount }).map((_, i) => {
                  const id = `right-${i}`;
                  if (bowlApples.includes(id)) return null;
                  return (
                    <motion.button
                      key={id}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => addAppleToBowl(id)}
                      className="cursor-pointer"
                    >
                      <AppleSVG id={id} />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-3">
            {[targetSum - 1, targetSum, targetSum + 2].map((opt) => (
              <button
                key={opt}
                onClick={() => {
                  if (opt === targetSum) {
                    onCompleteMission('math-add', 100, 3, [
                      {
                        concept_id: 'math-add-apples',
                        topic: 'Maths',
                        prompt: `What is ${leftCount} + ${rightCount}?`,
                        answer: String(targetSum),
                      },
                    ]);
                  } else {
                    soundEngine.playSfx('wrong');
                    setMood('sad');
                    setDialogue('Count the apples inside the Crystal Bowl together!');
                  }
                }}
                className="px-8 py-3.5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-display font-bold text-2xl shadow-lg cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {missionIdx === 3 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-xl border-4 border-purple-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-3xl text-slate-900 mb-3">
            Level 4: Double Treat! 1 Cookie + 1 Cookie = ?
          </h3>
          <div className="flex justify-center gap-4 mt-5">
            {[1, 2, 4].map((ans, idx) => (
              <motion.button
                key={ans}
                whileHover={{ scale: 1.08 }}
                onClick={() => {
                  if (ans === 2) {
                    soundEngine.playSfx('coin');
                    onCompleteMission('math-double', 100, 3, [
                      { concept_id: 'math-1-1', topic: 'Maths', prompt: 'What is 1 + 1?', answer: '2' },
                    ]);
                  } else {
                    soundEngine.playSfx('boing');
                    soundEngine.speak('Count 1 cookie and 1 more cookie!', 'tiko-turtle');
                  }
                }}
                style={{ backgroundColor: ['#f97316', '#22c55e', '#8b5cf6'][idx] }}
                className="w-24 h-24 rounded-3xl text-white font-hero text-4xl shadow-xl border-4 border-white cursor-pointer"
              >
                {ans}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {missionIdx === 1 && (
        <div className="grid md:grid-cols-2 gap-5">
          {/* Visual Subtraction */}
          <div className="rounded-3xl bg-white/95 p-6 shadow-xl text-center">
            <h3 className="font-display text-2xl font-bold text-slate-900 mb-2">
              Visual Subtraction: 6 − 2 = ?
            </h3>
            <p className="text-sm text-slate-600 mb-4">Tap 2 glowing gems to remove them, then see how many remain!</p>
            <div className="flex justify-center gap-2.5 my-5 flex-wrap">
              {gems.map((g) => (
                <motion.button
                  key={g}
                  whileHover={{ scale: 1.15 }}
                  onClick={() => {
                    if (gems.length <= 4) return;
                    soundEngine.playSfx('drop');
                    const next = gems.filter((x) => x !== g);
                    setGems(next);
                    if (next.length === 4) {
                      soundEngine.playSfx('excellent');
                      setMood('clapping');
                      setDialogue('6 take away 2 leaves 4 shiny gems! 6 - 2 = 4!');
                    }
                  }}
                  className="w-12 h-14 bg-gradient-to-b from-cyan-400 to-indigo-500 rounded-xl shadow-md text-white font-bold flex items-center justify-center cursor-pointer"
                >
                  <Sparkles className="w-6 h-6" />
                </motion.button>
              ))}
            </div>
            <div className="text-lg font-extrabold text-indigo-700">
              Remaining Gems: {gems.length} {gems.length === 4 && '✓ Perfect!'}
            </div>
            {gems.length < 6 && (
              <button
                onClick={() => setGems([1, 2, 3, 4, 5, 6])}
                className="mt-2 text-xs font-bold text-slate-500 underline cursor-pointer"
              >
                Reset 6 Gems
              </button>
            )}
          </div>

          {/* Interactive Number Line */}
          <div className="rounded-3xl bg-white/95 p-6 shadow-xl text-center flex flex-col justify-between">
            <div>
              <h3 className="font-display text-2xl font-bold text-slate-900 mb-2">
                Number Line Explorer
              </h3>
              <p className="text-sm text-slate-600 mb-4">Hop forward (+1) or backward (−1) to reach number 7!</p>
              <div className="flex items-center justify-between gap-1 bg-indigo-50 p-3 rounded-2xl my-4">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <div
                    key={n}
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition ${
                      hopPos === n ? 'bg-amber-400 text-slate-950 scale-125 shadow' : 'bg-white text-slate-600'
                    }`}
                  >
                    {n}
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => {
                    soundEngine.playSfx('jump');
                    setHopPos((p) => Math.max(0, p - 1));
                  }}
                  className="flex items-center gap-1 px-4 py-2.5 rounded-full bg-rose-100 text-rose-800 font-extrabold cursor-pointer"
                >
                  <Minus className="w-4 h-4" /> Hop Back
                </button>
                <button
                  onClick={() => {
                    soundEngine.playSfx('jump');
                    setHopPos((p) => Math.min(9, p + 1));
                  }}
                  className="flex items-center gap-1 px-4 py-2.5 rounded-full bg-emerald-500 text-white font-extrabold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Hop Forward
                </button>
              </div>
            </div>

            {hopPos === 7 && (
              <button
                onClick={() =>
                  onCompleteMission('math-sub', 100, 3, [
                    { concept_id: 'math-sub-6-2', topic: 'Maths', prompt: 'What is 6 minus 2?', answer: '4' },
                  ])
                }
                className="mt-4 w-full py-3 rounded-full bg-indigo-600 text-white font-display font-bold shadow-lg cursor-pointer"
              >
                Reached 7! Complete Cave Challenge
              </button>
            )}
          </div>
        </div>
      )}

      {missionIdx === 2 && (
        <div className="rounded-3xl bg-white/95 p-7 shadow-xl text-center max-w-2xl mx-auto">
          <h3 className="font-display text-2xl font-bold text-slate-900 mb-2">
            Word Problem &amp; Gem Sorting
          </h3>
          <p className="text-base font-bold text-slate-700 mb-5">
            &ldquo;{profile.name} found 3 golden stars, and Tiko Turtle gifted 2 more golden stars. Tap each star to count them all!&rdquo;
          </p>
          <div className="flex justify-center gap-3 mb-5">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onClick={() => {
                  soundEngine.playSfx('star');
                  setSortedStars((prev) => Math.max(prev, s));
                }}
                className={`w-14 h-14 rounded-2xl font-display font-bold text-xl shadow cursor-pointer transition ${
                  s <= sortedStars ? 'bg-amber-400 text-slate-950 scale-105' : 'bg-slate-100 text-slate-500'
                }`}
              >
                ★
              </button>
            ))}
          </div>
          <div className="flex justify-center gap-3">
            {[4, 5, 6].map((ans) => (
              <button
                key={ans}
                onClick={() => {
                  if (ans === 5) {
                    onCompleteMission('math-sort', 100, 3, [
                      { concept_id: 'math-word-3-2', topic: 'Maths', prompt: '3 stars plus 2 stars equals?', answer: '5' },
                    ]);
                  } else {
                    soundEngine.playSfx('wrong');
                    setDialogue('Tap all 5 stars above to count 3 + 2!');
                  }
                }}
                className="px-7 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-display font-bold text-2xl cursor-pointer"
              >
                {ans} Stars
              </button>
            ))}
          </div>
        </div>
      )}

      {missionIdx === 3 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-xl border-4 border-purple-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-3xl text-slate-900 mb-3">
            Level 4: Double Treat! 1 Cookie + 1 Cookie = ?
          </h3>
          <div className="flex justify-center gap-4 mt-5">
            {[1, 2, 4].map((ans, idx) => (
              <motion.button
                key={ans}
                whileHover={{ scale: 1.08 }}
                onClick={() => {
                  if (ans === 2) {
                    soundEngine.playSfx('coin');
                    onCompleteMission('math-double', 100, 3, [
                      { concept_id: 'math-1-1', topic: 'Maths', prompt: 'What is 1 + 1?', answer: '2' },
                    ]);
                  } else {
                    soundEngine.playSfx('boing');
                    soundEngine.speak('Count 1 cookie and 1 more cookie!', 'tiko-turtle');
                  }
                }}
                style={{ backgroundColor: ['#f97316', '#22c55e', '#8b5cf6'][idx] }}
                className="w-24 h-24 rounded-3xl text-white font-hero text-4xl shadow-xl border-4 border-white cursor-pointer"
              >
                {ans}
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </WorldLayout>
  );
};
