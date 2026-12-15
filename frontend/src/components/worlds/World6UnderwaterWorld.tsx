import { Pic } from '../Pic';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Waves, Sparkles, Recycle } from 'lucide-react';
import { WORLDS } from '../../data/worlds';
import { CharacterMood, Profile } from '../../types/game';
import { WorldLayout } from './WorldLayout';
import { soundEngine } from '../../audio/soundEngine';

const SEA_FRIENDS = [
  { name: 'Dolphin', color: '#06b6d4', fact: 'Dolphins click, whistle, and leap above waves!' },
  { name: 'Octopus', color: '#ec4899', fact: 'An octopus has 8 clever wiggly arms!' },
  { name: 'Sea Turtle', color: '#10b981', fact: 'Sea turtles swim thousands of miles across warm oceans.' },
  { name: 'Clownfish', color: '#f97316', fact: 'Clownfish live safely inside swaying sea anemones.' },
];

const FISH_PALETTE = [
  { body: '#f97316', stripe: '#ffffff', fin: '#fb923c', name: 'Clownfish' },
  { body: '#38bdf8', stripe: '#fef08a', fin: '#0284c7', name: 'Sky Tang' },
  { body: '#ec4899', stripe: '#fbcfe8', fin: '#db2777', name: 'Pink Angelfish' },
  { body: '#facc15', stripe: '#f97316', fin: '#eab308', name: 'Sunny Puffer' },
  { body: '#a855f7', stripe: '#e9d5ff', fin: '#7e22ce', name: 'Purple Guppy' },
  { body: '#22c55e', stripe: '#bbf7d0', fin: '#16a34a', name: 'Emerald Fish' },
];


interface World6Props {
  profile: Profile;
  missionIdx: number;
  onSelectMission: (idx: number) => void;
  onCompleteMission: (missionId: string, score: number, stars: number, concepts: { concept_id: string; topic: string; prompt: string; answer: string }[]) => void;
  onExit: () => void;
}

export const World6UnderwaterWorld: React.FC<World6Props> = ({
  profile,
  missionIdx,
  onSelectMission,
  onCompleteMission,
  onExit,
}) => {
  const world = WORLDS[5];
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [dialogue, setDialogue] = useState(
    `Splash-tastic, ${profile.name}! Count the colourful swimming fish and rescue the coral reef!`
  );
  const [cleanedItems, setCleanedItems] = useState<number[]>([]);
  const [countedFish, setCountedFish] = useState<number[]>([]);

  return (
    <WorldLayout
      world={world}
      profile={profile}
      activeMissionIdx={missionIdx}
      onSelectMission={onSelectMission}
      dialogue={dialogue}
      mood={mood}
      hintText="Tap each swimming fish to count 1 to 6 aloud, then pick the matching big number!"
      onExit={onExit}
    >
      {missionIdx === 0 && (
        <div className="rounded-[2rem] bg-white/95 p-6 shadow-xl border-4 border-cyan-200">
          <h3 className="font-hero text-2xl text-slate-900 mb-4 text-center">
            Meet the Coral Reef Creatures
          </h3>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-5">
            {SEA_FRIENDS.map((s) => (
              <motion.button
                key={s.name}
                whileHover={{ y: -5 }}
                onClick={() => {
                  soundEngine.playAnimalSound('dolphin');
                  soundEngine.speak(`${s.name}. ${s.fact}`, 'captain-splash');
                  setMood('excited');
                  setDialogue(s.fact);
                }}
                className="p-4 rounded-3xl bg-cyan-50 border-2 border-cyan-200 text-center cursor-pointer shadow"
              >
                <div
                  className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-white font-display font-bold text-2xl shadow mb-2"
                  style={{ backgroundColor: s.color }}
                >
                  <Waves className="w-8 h-8" />
                </div>
                <div className="font-display font-bold text-lg text-slate-900">{s.name}</div>
                <p className="text-xs text-slate-600 mt-1">{s.fact}</p>
              </motion.button>
            ))}
          </div>
          <div className="text-center">
            <button
              onClick={() =>
                onCompleteMission('sea-explore', 100, 3, [
                  { concept_id: 'sea-octopus', topic: 'Ocean', prompt: 'How many arms does an Octopus have?', answer: '8' },
                ])
              }
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-hero text-lg shadow-lg cursor-pointer hover:scale-105 transition"
            >
              Finish Level 1!
            </button>
          </div>
        </div>
      )}

      {missionIdx === 1 && (
        <div className="rounded-[2rem] bg-gradient-to-b from-cyan-500 via-sky-600 to-blue-800 p-7 shadow-2xl border-4 border-cyan-200 text-center max-w-3xl mx-auto text-white">
          <h3 className="font-hero text-3xl mb-2 drop-shadow">
            Count the Swimming Coral Fish!
          </h3>
          <p className="text-sm font-bold text-cyan-100 mb-5">
            Tap each cute fish to hear it count aloud, then tap the big matching number below!
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-5 rounded-3xl bg-sky-900/35 border-2 border-cyan-300/40 mb-6">
            {FISH_PALETTE.map((pal, i) => (
              <motion.button
                key={pal.name}
                animate={{ x: [-6, 6, -6], y: [0, -8, 0] }}
                transition={{ duration: 2.2 + i * 0.2, repeat: Infinity }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  soundEngine.playSfx('boing');
                  if (!countedFish.includes(i)) {
                    const next = [...countedFish, i];
                    setCountedFish(next);
                    soundEngine.speak(`${next.length}! ${pal.name}!`, 'captain-splash');
                  } else {
                    soundEngine.speak(`${i + 1}! ${pal.name}!`, 'captain-splash');
                  }
                }}
                className="flex flex-col items-center cursor-pointer"
              >
                <Pic name={['clownfish', 'fish', 'blowfish'][i % 3]} size={92} />
                <span className="block text-2xl font-black">{countedFish.includes(i) ? countedFish.indexOf(i) + 1 : '?'}</span>
                <span className="text-xs font-extrabold text-cyan-100">{pal.name}</span>
              </motion.button>
            ))}
          </div>

          <div className="flex justify-center gap-4">
            {[4, 6, 8].map((ans, idx) => (
              <motion.button
                key={ans}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (ans === 6) {
                    soundEngine.playSfx('coin');
                    onCompleteMission('sea-count', 100, 3, [
                      { concept_id: 'sea-fish-6', topic: 'Ocean', prompt: 'How many coral fish swam in Bubble Bay?', answer: '6' },
                    ]);
                  } else {
                    soundEngine.playSfx('boing');
                    soundEngine.speak('Tap each swimming fish one by one to count!', 'captain-splash');
                  }
                }}
                style={{ backgroundColor: ['#f97316', '#22c55e', '#ec4899'][idx] }}
                className="w-20 h-20 rounded-3xl text-white font-hero text-4xl shadow-xl border-4 border-white cursor-pointer"
              >
                {ans}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {missionIdx === 2 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-xl border-4 border-emerald-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-2xl sm:text-3xl text-slate-900 mb-2">
            Sparkling Ocean Rescue ({cleanedItems.length}/4 recycled)
          </h3>
          <p className="text-sm text-slate-600 mb-5">
            Tap all 4 floating plastic bottles to recycle them and keep the ocean clean!
          </p>
          <div className="flex justify-center gap-4 mb-6 flex-wrap">
            {[1, 2, 3, 4].map((id) => {
              const done = cleanedItems.includes(id);
              return (
                <button
                  key={id}
                  onClick={() => {
                    if (done) return;
                    soundEngine.playSfx('coin');
                    const next = [...cleanedItems, id];
                    setCleanedItems(next);
                    if (next.length === 4) {
                      onCompleteMission('sea-clean', 100, 3, [
                        { concept_id: 'sea-conservation', topic: 'Ocean', prompt: 'How do we protect sea turtles?', answer: 'Keep oceans clean & recycle' },
                      ]);
                    }
                  }}
                  className={`px-6 py-5 rounded-3xl font-bold flex flex-col items-center gap-1 cursor-pointer transition shadow ${
                    done ? 'bg-emerald-100 text-emerald-700' : 'bg-cyan-100 hover:bg-cyan-200 text-cyan-900'
                  }`}
                >
                  {done ? <Sparkles className="w-7 h-7 text-emerald-600" /> : <Recycle className="w-7 h-7" />}
                  <span className="text-sm font-extrabold">{done ? 'Recycled!' : `Bottle #${id}`}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {missionIdx === 3 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-xl border-4 border-sky-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-3xl text-slate-900 mb-4">
            Level 4 Quiz: Which Ocean Friend Has 8 Wiggly Arms?
          </h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {['Octopus', 'Dolphin', 'Clownfish'].map((opt, idx) => (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.07 }}
                onClick={() => {
                  if (opt === 'Octopus') {
                    soundEngine.playSfx('coin');
                    onCompleteMission('sea-quiz', 100, 3, [
                      { concept_id: 'sea-octopus-8', topic: 'Ocean', prompt: 'Which sea creature has 8 arms?', answer: 'Octopus' },
                    ]);
                  } else {
                    soundEngine.playSfx('boing');
                    soundEngine.speak('Hint: It starts with O and has 8 arms!', 'captain-splash');
                  }
                }}
                style={{ backgroundColor: ['#ec4899', '#06b6d4', '#f97316'][idx] }}
                className="py-6 rounded-3xl text-white font-hero text-2xl shadow-xl border-4 border-white cursor-pointer"
              >
                {opt}
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </WorldLayout>
  );
};
