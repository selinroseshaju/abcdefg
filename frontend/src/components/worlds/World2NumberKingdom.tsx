import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Volume2, Coins } from 'lucide-react';
import { WORLDS } from '../../data/worlds';
import { CharacterMood, Profile } from '../../types/game';
import { WorldLayout } from './WorldLayout';
import { soundEngine } from '../../audio/soundEngine';

const COUNTING_CARDS = [
  { num: 1, word: 'One', item: 'Rainbow', color: '#38bdf8' },
  { num: 2, word: 'Two', item: 'Lions', color: '#f59e0b' },
  { num: 3, word: 'Three', item: 'Elephants', color: '#10b981' },
  { num: 4, word: 'Four', item: 'Cars', color: '#ef4444' },
  { num: 5, word: 'Five', item: 'Trees', color: '#22c55e' },
  { num: 6, word: 'Six', item: 'Strawberries', color: '#ec4899' },
  { num: 7, word: 'Seven', item: 'Flowers', color: '#8b5cf6' },
  { num: 8, word: 'Eight', item: 'Apples', color: '#f97316' },
  { num: 9, word: 'Nine', item: 'Bees', color: '#eab308' },
  { num: 10, word: 'Ten', item: 'Stars', color: '#6366f1' },
];

const WORKSHEET_ROWS = [
  { label: 'Smiling Green Apples', count: 5, color: '#84cc16', shape: 'apple' },
  { label: 'Pink Butterflies', count: 4, color: '#f472b6', shape: 'butterfly' },
  { label: 'Blue Sailboats', count: 3, color: '#3b82f6', shape: 'boat' },
  { label: 'Golden Stars', count: 6, color: '#facc15', shape: 'star' },
];

function SmilingObject({ shape, color, index, onTap }: { shape: string; color: string; index: number; onTap: () => void }) {
  return (
    <motion.button
      whileHover={{ scale: 1.18, rotate: 6 }}
      whileTap={{ scale: 0.85 }}
      onClick={onTap}
      className="w-12 h-12 rounded-2xl shadow-md border-2 border-white flex flex-col items-center justify-center cursor-pointer relative"
      style={{ backgroundColor: color }}
      title={`Count ${index + 1}`}
    >
      <span className="flex gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
        <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
      </span>
      <span className="w-3 h-1.5 border-b-2 border-slate-900 rounded-b-full mt-0.5" />
      <span className="text-[9px] font-black text-slate-900/75 uppercase mt-0.5">{shape[0]}</span>
    </motion.button>
  );
}

interface World2Props {
  profile: Profile;
  missionIdx: number;
  onSelectMission: (idx: number) => void;
  onCompleteMission: (missionId: string, score: number, stars: number, concepts: { concept_id: string; topic: string; prompt: string; answer: string }[]) => void;
  onExit: () => void;
}

export const World2NumberKingdom: React.FC<World2Props> = ({
  profile,
  missionIdx,
  onSelectMission,
  onCompleteMission,
  onExit,
}) => {
  const world = WORLDS[1];
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [dialogue, setDialogue] = useState(
    `BOING! Welcome ${profile.name}! Tap the colourful 1 to 10 cards and count smiling friends with Tiko!`
  );

  // Level 1: 1-10 Flashcard Grid + Star Bridge
  const [tappedNums, setTappedNums] = useState<number[]>([1]);
  const [collectedStars, setCollectedStars] = useState<number[]>([]);
  const targetStars = 5;

  // Level 2: Counting Numbers Worksheet Game (exact match to uploaded Counting Numbers image!)
  const [rowIdx, setRowIdx] = useState(0);
  const [tappedObjs, setTappedObjs] = useState<number[]>([]);

  // Level 3: Bubble Pop Number Game + Bigger Tower
  const [poppedBubbles, setPoppedBubbles] = useState<number[]>([]);
  const [targetBubble, setTargetBubble] = useState(1);

  const currentRow = WORKSHEET_ROWS[rowIdx];

  return (
    <WorldLayout
      world={world}
      profile={profile}
      activeMissionIdx={missionIdx}
      onSelectMission={onSelectMission}
      dialogue={dialogue}
      mood={mood}
      hintText="Tap each smiling object to count 1, 2, 3... aloud, then tap the big matching number!"
      onExit={onExit}
    >
      {missionIdx === 0 && (
        <div className="space-y-4">
          {/* Numbers 1–10 Colorful Cards (inspired by uploaded Vecteezy 1-10 cards) */}
          <div className="rounded-[2rem] bg-white/95 p-5 shadow-xl border-4 border-sky-200">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <h3 className="font-hero text-2xl text-slate-900">
                Learn Numbers 1 to 10!
              </h3>
              <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" /> Explored {tappedNums.length}/10
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {COUNTING_CARDS.map((card) => (
                <motion.button
                  key={card.num}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    soundEngine.playSfx('coin');
                    soundEngine.speak(`${card.num}! ${card.word} ${card.item}!`, 'tiko-turtle');
                    setMood('excited');
                    setDialogue(`${card.num} — ${card.word} ${card.item}!`);
                    if (!tappedNums.includes(card.num)) setTappedNums((p) => [...p, card.num]);
                  }}
                  className="p-3.5 rounded-3xl border-2 border-slate-100 shadow-md text-center cursor-pointer bg-gradient-to-b from-white to-sky-50"
                >
                  <div
                    className="w-12 h-12 mx-auto rounded-2xl font-hero text-3xl text-white flex items-center justify-center shadow mb-1.5"
                    style={{ backgroundColor: card.color }}
                  >
                    {card.num}
                  </div>
                  <div className="font-display font-bold text-slate-900 text-sm">{card.word}</div>
                  <div className="text-[11px] font-bold text-slate-500">{card.item}</div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* 5-Star Bridge Unlock */}
          <div className="rounded-[2rem] bg-white/95 p-5 shadow-xl text-center border-4 border-amber-200">
            <h4 className="font-hero text-xl text-slate-900 mb-2">
              Tap 5 Magic Stars Aloud to Cross Tiko&apos;s Bridge! ({collectedStars.length}/{targetStars})
            </h4>
            <div className="flex justify-center gap-3 my-3">
              {[0, 1, 2, 3, 4].map((idx) => {
                const got = collectedStars.includes(idx);
                return (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.88 }}
                    onClick={() => {
                      if (got) return;
                      const next = [...collectedStars, idx];
                      setCollectedStars(next);
                      soundEngine.playSfx('star');
                      soundEngine.speak(`${next.length}!`, 'tiko-turtle');
                      if (next.length === targetStars) {
                        onCompleteMission('num-bridge', 100, 3, [
                          { concept_id: 'num-5-stars', topic: 'Numbers', prompt: 'How many stars unlock the bridge?', answer: '5' },
                        ]);
                      }
                    }}
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg cursor-pointer transition ${
                      got ? 'bg-amber-400 text-white' : 'bg-sky-100 hover:bg-sky-200 text-sky-500'
                    }`}
                  >
                    <Star className={`w-9 h-9 ${got ? 'fill-white' : ''}`} />
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {missionIdx === 1 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-2xl border-4 border-purple-200 text-center max-w-2xl mx-auto">
          <div className="text-xs font-extrabold uppercase text-purple-600 mb-1">
            Counting Numbers Game • Round {rowIdx + 1} of {WORKSHEET_ROWS.length}
          </div>
          <h3 className="font-hero text-3xl text-purple-700 mb-2">
            Count the {currentRow.label}!
          </h3>
          <p className="text-sm font-bold text-slate-600 mb-5">
            Tap each smiling friend to count, then tap the big matching number!
          </p>

          <div className="flex justify-center gap-3 flex-wrap p-5 rounded-3xl bg-amber-50 border-2 border-dashed border-amber-300 mb-6">
            {Array.from({ length: currentRow.count }).map((_, i) => (
              <SmilingObject
                key={i}
                shape={currentRow.shape}
                color={currentRow.color}
                index={i}
                onTap={() => {
                  soundEngine.playSfx('boing');
                  if (!tappedObjs.includes(i)) {
                    const next = [...tappedObjs, i];
                    setTappedObjs(next);
                    soundEngine.speak(String(next.length), 'tiko-turtle');
                  } else {
                    soundEngine.speak(String(i + 1), 'tiko-turtle');
                  }
                }}
              />
            ))}
          </div>

          <div className="flex justify-center gap-4">
            {[currentRow.count - 1, currentRow.count, currentRow.count + 2].map((opt, idx) => (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (opt === currentRow.count) {
                    soundEngine.playSfx('coin');
                    soundEngine.playSfx('giggle');
                    setMood('clapping');
                    if (rowIdx + 1 >= WORKSHEET_ROWS.length) {
                      onCompleteMission('num-order', 100, 3, [
                        { concept_id: 'num-count-6', topic: 'Numbers', prompt: 'How many golden stars were in the last row?', answer: '6' },
                      ]);
                    } else {
                      setRowIdx((r) => r + 1);
                      setTappedObjs([]);
                      soundEngine.speak(`Yay! ${opt}! Let's count the next row!`, 'tiko-turtle');
                    }
                  } else {
                    soundEngine.playSfx('boing');
                    setMood('sad');
                    soundEngine.speak('Oops! Tap each smiling friend one by one and count again!', 'tiko-turtle');
                  }
                }}
                style={{ backgroundColor: ['#3b82f6', '#22c55e', '#f59e0b'][idx] }}
                className="w-20 h-20 rounded-3xl text-white font-hero text-4xl shadow-xl border-4 border-white cursor-pointer"
              >
                {opt}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {missionIdx === 2 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-2xl border-4 border-emerald-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-3xl text-slate-900 mb-2">
            Pop the Number Bubbles in Order! (1 → 5)
          </h3>
          <p className="text-sm font-bold text-sky-700 mb-5">
            Next bubble to pop: <span className="text-2xl font-hero text-rose-500">#{targetBubble}</span>
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-6">
            {[3, 1, 5, 2, 4].map((num) => {
              const popped = poppedBubbles.includes(num);
              return (
                <motion.button
                  key={num}
                  animate={popped ? { scale: 0, opacity: 0 } : { y: [0, -10, 0] }}
                  transition={{ duration: 1.8, repeat: popped ? 0 : Infinity, delay: num * 0.15 }}
                  onClick={() => {
                    if (num === targetBubble) {
                      soundEngine.playSfx('coin');
                      soundEngine.speak(`${num}! Pop!`, 'tiko-turtle');
                      const nextPopped = [...poppedBubbles, num];
                      setPoppedBubbles(nextPopped);
                      if (num === 5) {
                        onCompleteMission('num-compare', 100, 3, [
                          { concept_id: 'num-bubbles-1-5', topic: 'Numbers', prompt: 'Count from 1 to 5!', answer: '1, 2, 3, 4, 5' },
                        ]);
                      } else {
                        setTargetBubble(num + 1);
                      }
                    } else {
                      soundEngine.playSfx('boing');
                      soundEngine.speak(`Find bubble number ${targetBubble}!`, 'tiko-turtle');
                    }
                  }}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-sky-300 via-cyan-400 to-blue-500 text-white font-hero text-4xl shadow-xl border-4 border-white cursor-pointer flex items-center justify-center"
                >
                  {num}
                </motion.button>
              );
            })}
          </div>

          <button
            onClick={() => soundEngine.speak(`Pop bubble number ${targetBubble}!`, 'tiko-turtle')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sky-100 text-sky-800 font-bold text-sm cursor-pointer"
          >
            <Volume2 className="w-4 h-4" /> Hear Clue
          </button>
        </div>
      )}

      {missionIdx === 3 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-2xl border-4 border-amber-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-3xl text-slate-900 mb-4">
            Level 4: Which Tower Has MORE Blocks?
          </h3>
          <div className="flex items-end justify-center gap-8">
            {[
              { val: 8, h: 'h-36', color: '#22c55e' },
              { val: 3, h: 'h-16', color: '#f97316' },
            ].map((tower) => (
              <motion.button
                key={tower.val}
                whileHover={{ scale: 1.08 }}
                onClick={() => {
                  if (tower.val === 8) {
                    soundEngine.playSfx('coin');
                    onCompleteMission('num-bigger', 100, 3, [
                      { concept_id: 'num-more-8', topic: 'Numbers', prompt: 'Which is bigger: 8 or 3?', answer: '8' },
                    ]);
                  } else {
                    soundEngine.playSfx('boing');
                    soundEngine.speak('Tap the taller green tower!', 'tiko-turtle');
                  }
                }}
                style={{ backgroundColor: tower.color }}
                className={`w-28 ${tower.h} rounded-3xl text-white font-hero text-5xl shadow-xl border-4 border-white flex items-center justify-center cursor-pointer`}
              >
                {tower.val}
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </WorldLayout>
  );
};
