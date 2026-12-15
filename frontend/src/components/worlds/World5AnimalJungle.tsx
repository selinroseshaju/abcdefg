import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Sun, CloudRain } from 'lucide-react';
import { WORLDS } from '../../data/worlds';
import { CharacterMood, Profile } from '../../types/game';
import { WorldLayout } from './WorldLayout';
import { PictureCardArt } from '../PictureCardArt';
import { soundEngine } from '../../audio/soundEngine';

const ANIMALS = [
  { name: 'Lion', soundLabel: 'Roar!', type: 'Wild', color: '#f59e0b', fact: 'Lions live on grassy savannas.' },
  { name: 'Elephant', soundLabel: 'Trumpet!', type: 'Wild', color: '#64748b', fact: 'Elephants use their long trunk to drink and greet.' },
  { name: 'Dog', soundLabel: 'Woof!', type: 'Domestic', color: '#b45309', fact: 'Dogs are playful family pets.' },
  { name: 'Cat', soundLabel: 'Meow!', type: 'Domestic', color: '#fb923c', fact: 'Cats purr when they feel cosy.' },
  { name: 'Cow', soundLabel: 'Moo!', type: 'Domestic', color: '#334155', fact: 'Cows graze in sunny green meadows.' },
  { name: 'Owl', soundLabel: 'Hoot!', type: 'Wild', color: '#d97706', fact: 'Owls can see wonderfully at night.' },
];

interface World5Props {
  profile: Profile;
  missionIdx: number;
  onSelectMission: (idx: number) => void;
  onCompleteMission: (missionId: string, score: number, stars: number, concepts: { concept_id: string; topic: string; prompt: string; answer: string }[]) => void;
  onExit: () => void;
}

export const World5AnimalJungle: React.FC<World5Props> = ({
  profile,
  missionIdx,
  onSelectMission,
  onCompleteMission,
  onExit,
}) => {
  const world = WORLDS[4];
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [dialogue, setDialogue] = useState(
    `Hoo-hoo, ${profile.name}! Tap each jungle & farm friend to hear their voice!`
  );
  const [heardAnimals, setHeardAnimals] = useState<string[]>([]);
  const [weatherMode, setWeatherMode] = useState<'sunny' | 'rainy'>('sunny');
  const [homeStep, setHomeStep] = useState(0);
  const HOME_PUZZLES = [
    { animal: 'Owl', home: 'Tree Nest', options: ['Tree Nest', 'Ocean', 'Doghouse'] },
    { animal: 'Fish', home: 'Sparkling Pond', options: ['Tree Nest', 'Sparkling Pond', 'Jungle Cave'] },
    { animal: 'Dog', home: 'Cosy Doghouse', options: ['Cosy Doghouse', 'Cloud', 'Pond'] },
  ];

  const playAnimal = (a: (typeof ANIMALS)[number]) => {
    soundEngine.playAnimalSound(a.name);
    setTimeout(() => soundEngine.speak(`${a.name} says ${a.soundLabel} ${a.fact}`, 'professor-owl'), 550);
    setMood('excited');
    setDialogue(`${a.name} says "${a.soundLabel}" — ${a.fact}`);
    if (!heardAnimals.includes(a.name)) {
      setHeardAnimals((prev) => [...prev, a.name]);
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
      hintText="Tap every animal card to listen to its sound, then collect your Animal Detective star!"
      onExit={onExit}
    >
      {missionIdx === 0 && (
        <div className="rounded-3xl bg-white/95 p-6 shadow-xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-5">
            {ANIMALS.map((a) => (
              <motion.button
                key={a.name}
                whileHover={{ y: -4 }}
                onClick={() => playAnimal(a)}
                className="p-4 rounded-3xl border-2 border-emerald-100 bg-emerald-50/70 hover:bg-emerald-100/80 text-center shadow cursor-pointer transition"
              >
                <div
                  className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-white font-display font-bold text-2xl shadow mb-2"
                  style={{ backgroundColor: a.color }}
                >
                  {a.name[0]}
                </div>
                <div className="font-display font-bold text-xl text-slate-900">{a.name}</div>
                <div className="text-xs font-extrabold text-emerald-700 flex items-center justify-center gap-1 mt-1">
                  <Volume2 className="w-3.5 h-3.5" />
                  {a.soundLabel}
                </div>
              </motion.button>
            ))}
          </div>
          <div className="text-center">
            <button
              onClick={() =>
                onCompleteMission('ani-sounds', 100, 3, [
                  { concept_id: 'ani-elephant', topic: 'Animals', prompt: 'Which animal trumpets with a trunk?', answer: 'Elephant' },
                ])
              }
              className="px-7 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-lg shadow cursor-pointer"
            >
              Finish Animal Sounds ({heardAnimals.length}/6 heard)
            </button>
          </div>
        </div>
      )}

      {missionIdx === 1 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-2xl border-4 border-lime-200 text-center max-w-2xl mx-auto">
          <div className="text-xs font-extrabold uppercase text-emerald-600 mb-1">
            Animal Home Match • {homeStep + 1} of {HOME_PUZZLES.length}
          </div>
          <h3 className="font-hero text-3xl text-slate-900 mb-5">
            Where does the {HOME_PUZZLES[homeStep].animal} live?
          </h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {HOME_PUZZLES[homeStep].options.map((opt, idx) => (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  if (opt === HOME_PUZZLES[homeStep].home) {
                    soundEngine.playSfx('coin');
                    soundEngine.playAnimalSound(HOME_PUZZLES[homeStep].animal);
                    if (homeStep + 1 >= HOME_PUZZLES.length) {
                      onCompleteMission('ani-habitats', 100, 3, [
                        { concept_id: 'ani-home-owl', topic: 'Animals', prompt: 'Where does an Owl live?', answer: 'Tree Nest' },
                      ]);
                    } else {
                      setHomeStep((s) => s + 1);
                      soundEngine.speak(`Yay! A ${HOME_PUZZLES[homeStep].animal} lives in a ${opt}!`, 'professor-owl');
                    }
                  } else {
                    soundEngine.playSfx('boing');
                    soundEngine.speak(`Think! Where does a ${HOME_PUZZLES[homeStep].animal} feel happy?`, 'professor-owl');
                  }
                }}
                style={{ backgroundColor: ['#10b981', '#0ea5e9', '#f59e0b'][idx] }}
                className="py-6 px-4 rounded-3xl text-white font-hero text-xl shadow-xl border-4 border-white cursor-pointer"
              >
                {opt}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {missionIdx === 2 && (
        <div className="rounded-[2rem] bg-white/95 p-6 shadow-2xl border-4 border-emerald-200 text-center max-w-3xl mx-auto">
          <h3 className="font-hero text-2xl sm:text-3xl text-slate-900 mb-2">
            Fruits &amp; Vegetables Picture Garden!
          </h3>
          <p className="text-sm font-bold text-slate-600 mb-4">
            Tap any yummy fruit or vegetable picture to see and hear its name!
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            {[
              { name: 'Apple', kind: 'Fruit', color: '#fee2e2' },
              { name: 'Banana', kind: 'Fruit', color: '#fef9c3' },
              { name: 'Strawberry', kind: 'Fruit', color: '#ffe4e6' },
              { name: 'Mango', kind: 'Fruit', color: '#ffedd5' },
              { name: 'Carrot', kind: 'Vegetable', color: '#ffedd5' },
              { name: 'Tomato', kind: 'Vegetable', color: '#fee2e2' },
              { name: 'Broccoli', kind: 'Vegetable', color: '#dcfce7' },
              { name: 'Corn', kind: 'Vegetable', color: '#fef9c3' },
            ].map((item) => (
              <motion.button
                key={item.name}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  soundEngine.playSfx('coin');
                  soundEngine.speak(`${item.name}! ${item.name} is a healthy ${item.kind}!`, 'professor-owl');
                  setDialogue(`${item.name} is a yummy ${item.kind}!`);
                }}
                style={{ backgroundColor: item.color }}
                className="p-3 rounded-3xl border-2 border-white shadow-md flex flex-col items-center cursor-pointer"
              >
                <PictureCardArt name={item.name} size={74} />
                <div className="font-hero text-base text-slate-900 mt-1">{item.name}</div>
                <span className="text-[11px] font-extrabold text-emerald-700">{item.kind}</span>
              </motion.button>
            ))}
          </div>

          <div className="flex justify-center gap-3 mb-4 flex-wrap">
            <button
              onClick={() => {
                setWeatherMode('sunny');
                soundEngine.playSfx('giggle');
                soundEngine.speak('Sunny Day! Sunshine helps fruits and vegetables grow!', 'professor-owl');
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-extrabold cursor-pointer shadow ${
                weatherMode === 'sunny' ? 'bg-amber-400 text-slate-950' : 'bg-slate-100'
              }`}
            >
              <Sun className="w-4 h-4" /> Sunny Day
            </button>
            <button
              onClick={() => {
                setWeatherMode('rainy');
                soundEngine.playSfx('boing');
                soundEngine.speak('Gentle Rain! Rainwaters our garden plants!', 'professor-owl');
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-extrabold cursor-pointer shadow ${
                weatherMode === 'rainy' ? 'bg-sky-500 text-white' : 'bg-slate-100'
              }`}
            >
              <CloudRain className="w-4 h-4" /> Gentle Rain
            </button>
          </div>

          <button
            onClick={() =>
              onCompleteMission('ani-science', 100, 3, [
                { concept_id: 'sci-carrot-veg', topic: 'Vegetables', prompt: 'Is a Carrot a fruit or a vegetable?', answer: 'Vegetable' },
              ])
            }
            className="px-8 py-3.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-hero text-xl shadow-lg cursor-pointer hover:scale-105 transition"
          >
            Complete Garden Level!
          </button>
        </div>
      )}

      {missionIdx === 3 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-xl border-4 border-amber-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-3xl text-slate-900 mb-4">
            Level 4: Which Animal Says &ldquo;MOO&rdquo;?
          </h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {['Cow', 'Cat', 'Owl'].map((opt, idx) => (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.07 }}
                onClick={() => {
                  if (opt === 'Cow') {
                    soundEngine.playAnimalSound('cow');
                    onCompleteMission('ani-quiz', 100, 3, [
                      { concept_id: 'ani-cow-moo', topic: 'Animals', prompt: 'Which animal says Moo?', answer: 'Cow' },
                    ]);
                  } else {
                    soundEngine.playSfx('boing');
                    soundEngine.speak('Listen! Moooo!', 'professor-owl');
                  }
                }}
                style={{ backgroundColor: ['#334155', '#fb923c', '#d97706'][idx] }}
                className="py-6 rounded-3xl text-white font-hero text-3xl shadow-xl border-4 border-white cursor-pointer"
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
