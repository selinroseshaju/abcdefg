import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { WORLDS } from '../../data/worlds';
import { CharacterMood, Profile, WorldId } from '../../types/game';
import { WorldLayout } from './WorldLayout';
import { Pic } from '../Pic';
import { soundEngine } from '../../audio/soundEngine';

const POOLS: Record<WorldId, string[]> = {
  'alphabet-forest': ['apple', 'ball', 'cat', 'dog', 'elephant', 'frog', 'kite', 'moon', 'zebra'],
  'number-kingdom': ['star', 'balloon', 'duck', 'apple', 'car'],
  'maths-cave': ['apple', 'banana', 'star', 'cherry', 'egg'],
  'colour-paradise': ['strawberry', 'banana', 'carrot', 'broccoli', 'grapes', 'eggplant'],
  'animal-jungle': ['lion', 'monkey', 'cow', 'rabbit', 'giraffe', 'bear'],
  'underwater-world': ['fish', 'clownfish', 'octopus', 'dolphin', 'turtle', 'crab', 'whale'],
  'grand-castle': ['rainbow', 'butterfly', 'owl', 'flower', 'violin', 'house'],
};
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const ROUNDS = 5;

interface Props {
  worldId: WorldId;
  profile: Profile;
  missionIdx: number;
  onSelectMission: (i: number) => void;
  onCompleteMission: (id: string, score: number, stars: number, c: { concept_id: string; topic: string; prompt: string; answer: string }[]) => void;
  onExit: () => void;
}

export const PictureQuest: React.FC<Props> = ({ worldId, profile, missionIdx, onSelectMission, onCompleteMission, onExit }) => {
  const world = WORLDS.find((w) => w.id === worldId)!;
  const counting = missionIdx === 5;
  const [round, setRound] = useState(0);
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [wrong, setWrong] = useState<string | null>(null);

  const q = useMemo(() => {
    const [target, a, b] = shuffle(POOLS[worldId]);
    const n = 2 + Math.floor(Math.random() * (round + 3));
    const nums = shuffle([n - 1, n, n + 1]).map(String);
    const letter = target[0].toUpperCase();
    const prompt = counting
      ? `How many ${target} can you count?`
      : worldId === 'alphabet-forest' ? `${letter} is for? Tap the picture!` : `Where is the ${target}?`;
    return { target, n, prompt, letter, options: counting ? nums : shuffle([target, a, b]) };
  }, [worldId, missionIdx, round]);

  useEffect(() => { soundEngine.speak(q.prompt, world.character); }, [q]);

  const pick = (opt: string) => {
    const answer = counting ? String(q.n) : q.target;
    if (opt !== answer) {
      setWrong(opt); setMood('sad' as CharacterMood);
      soundEngine.playSfx('tryAgain');
      soundEngine.speak('Oopsie! Try again, cutie!', world.character);
      return;
    }
    setWrong(null); setMood('happy');
    soundEngine.playSfx('correct');
    if (round + 1 < ROUNDS) return setRound(round + 1);
    setRound(0);
    onCompleteMission(world.missions[missionIdx].id, 100, 3, [
      { concept_id: world.missions[missionIdx].id, topic: world.title, prompt: q.prompt, answer },
    ]);
  };

  return (
    <WorldLayout world={world} profile={profile} activeMissionIdx={missionIdx} onSelectMission={(i) => { setRound(0); onSelectMission(i); }}
      dialogue={q.prompt} mood={mood} hintText={q.prompt} onExit={onExit}>
      <div className="rounded-[2.5rem] bg-white/95 p-6 text-center shadow-2xl">
        <div className="text-2xl mb-2">{Array.from({ length: ROUNDS }, (_, i) => (i < round ? '⭐' : '⚪')).join(' ')}</div>
        {counting ? (
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            {Array.from({ length: q.n }, (_, i) => <Pic key={`${round}-${i}`} name={q.target} size={96} />)}
          </div>
        ) : (
          <button onClick={() => soundEngine.speak(q.prompt, world.character)} className="mb-6 text-8xl font-black text-fuchsia-600 cursor-pointer">
            {worldId === 'alphabet-forest' ? q.letter : q.target.toUpperCase()} 🔊
          </button>
        )}
        <div className="grid grid-cols-3 gap-3 sm:gap-6">
          {q.options.map((o) => (
            <motion.button key={`${round}-${o}`} initial={{ scale: 0 }} animate={wrong === o ? { x: [-12, 12, -8, 8, 0], scale: 1 } : { scale: 1 }}
              whileTap={{ scale: 0.88 }} onClick={() => pick(o)}
              className="min-h-36 rounded-[2rem] border-8 border-white bg-gradient-to-b from-amber-200 to-pink-200 shadow-xl flex items-center justify-center text-7xl font-black text-slate-800 cursor-pointer">
              {counting ? o : <Pic name={o} size={110} />}
            </motion.button>
          ))}
        </div>
      </div>
    </WorldLayout>
  );
};
