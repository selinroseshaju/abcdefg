import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Eraser, CheckCircle2, Sparkles, Coins } from 'lucide-react';
import { WORLDS } from '../../data/worlds';
import { AIStatus, CharacterMood, Profile } from '../../types/game';
import { WorldLayout } from './WorldLayout';
import { VoiceTeacherWidget } from '../VoiceTeacherWidget';
import { PictureCardArt } from '../PictureCardArt';
import { soundEngine } from '../../audio/soundEngine';

const ALPHABET_ITEMS = [
  { letter: 'A', word: 'Apple', extras: ['Ant', 'Alligator', 'Airplane', 'Astronaut'], sound: 'ah', color: '#ef4444' },
  { letter: 'B', word: 'Ball', extras: ['Bear', 'Butterfly', 'Banana', 'Boat'], sound: 'buh', color: '#3b82f6' },
  { letter: 'C', word: 'Cat', extras: ['Car', 'Cake', 'Cloud', 'Cow'], sound: 'kuh', color: '#f59e0b' },
  { letter: 'D', word: 'Duck', extras: ['Dog', 'Dolphin', 'Drum', 'Door'], sound: 'duh', color: '#eab308' },
  { letter: 'E', word: 'Elephant', extras: ['Egg', 'Eagle', 'Engine', 'Elf'], sound: 'eh', color: '#8b5cf6' },
  { letter: 'F', word: 'Fish', extras: ['Frog', 'Flower', 'Fox', 'Fan'], sound: 'fuh', color: '#06b6d4' },
  { letter: 'G', word: 'Grapes', extras: ['Giraffe', 'Goat', 'Gift', 'Grass'], sound: 'guh', color: '#a855f7' },
  { letter: 'H', word: 'Hat', extras: ['Horse', 'House', 'Heart', 'Hippo'], sound: 'huh', color: '#ec4899' },
  { letter: 'L', word: 'Lion', extras: ['Leaf', 'Lemon', 'Ladybug', 'Lamp'], sound: 'luh', color: '#d97706' },
  { letter: 'M', word: 'Moon', extras: ['Monkey', 'Mango', 'Mouse', 'Milk'], sound: 'muh', color: '#6366f1' },
  { letter: 'S', word: 'Sun', extras: ['Star', 'Strawberry', 'Snake', 'Ship'], sound: 'sss', color: '#10b981' },
  { letter: 'Y', word: 'Yak', extras: ['Yellow', 'Yo-yo', 'Yarn', 'Yacht'], sound: 'yuh', color: '#f97316' },
];

const MARKER_COLORS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];

function SmilingCartoonLetter({ letter, color }: { letter: string; color: string }) {
  return (
    <motion.div
      animate={{ y: [0, -8, 0], rotate: [-2, 2, -2] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      className="relative inline-flex items-center justify-center w-28 h-28 rounded-3xl shadow-xl border-4 border-white select-none"
      style={{ backgroundColor: color }}
    >
      <span className="font-hero text-6xl text-white drop-shadow">{letter}</span>
      {/* Cute cartoon eyes & smile badge */}
      <span className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-amber-300 border-2 border-white flex flex-col items-center justify-center shadow">
        <span className="flex gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
        </span>
        <span className="w-3.5 h-1.5 border-b-2 border-slate-900 rounded-b-full mt-0.5" />
      </span>
    </motion.div>
  );
}

interface World1Props {
  profile: Profile;
  aiStatus: AIStatus;
  missionIdx: number;
  onSelectMission: (idx: number) => void;
  onCompleteMission: (missionId: string, score: number, stars: number, concepts: { concept_id: string; topic: string; prompt: string; answer: string }[]) => void;
  onExit: () => void;
}

export const World1AlphabetForest: React.FC<World1Props> = ({
  profile,
  aiStatus,
  missionIdx,
  onSelectMission,
  onCompleteMission,
  onExit,
}) => {
  const world = WORLDS[0];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [exploredLetters, setExploredLetters] = useState<string[]>(['A']);
  const [coinsWon, setCoinsWon] = useState(0);
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [dialogue, setDialogue] = useState(
    `BOING! Hi ${profile.name}! Tap any smiling letter to play and collect golden coins!`
  );

  // Level 2: Colorful Cartoon Sound Game (3-5 yr friendly!)
  const [matchRound, setMatchRound] = useState(0);
  const MATCH_QUESTIONS = [
    { prompt: 'Tap the letter that starts APPLE!', target: 'A', options: ['A', 'B', 'C', 'S'] },
    { prompt: 'Tap the letter that starts BALL!', target: 'B', options: ['M', 'B', 'D', 'L'] },
    { prompt: 'Tap the letter that starts YAK!', target: 'Y', options: ['S', 'A', 'Y', 'F'] },
  ];

  // Level 3: Colourful Marker Tracing
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [traceLetter, setTraceLetter] = useState('A');
  const [markerColor, setMarkerColor] = useState('#ef4444');
  const [strokePoints, setStrokePoints] = useState(0);

  const currentItem = ALPHABET_ITEMS[selectedIdx];

  const handleSelectLetter = (idx: number) => {
    const item = ALPHABET_ITEMS[idx];
    setSelectedIdx(idx);
    setMood('excited');
    soundEngine.playSfx('boing');
    soundEngine.playSfx('coin');
    setCoinsWon((c) => c + 10);
    const msg = `Yay! ${item.letter}! ${item.letter} is for ${item.word}! ${item.sound}!`;
    setDialogue(msg);
    soundEngine.speak(msg, 'bibi-bunny');
    if (!exploredLetters.includes(item.letter)) {
      setExploredLetters((prev) => [...prev, item.letter]);
    }
  };

  useEffect(() => {
    if (missionIdx === 2 && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, 340, 260);
        ctx.font = 'bold 190px Titan One, Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#cbd5e1';
        ctx.setLineDash([10, 10]);
        ctx.lineWidth = 5;
        ctx.strokeText(traceLetter, 170, 140);
        ctx.setLineDash([]);
      }
    }
  }, [missionIdx, traceLetter]);

  const drawPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = markerColor;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
    setStrokePoints((p) => p + 1);
  };

  return (
    <WorldLayout
      world={world}
      profile={profile}
      activeMissionIdx={missionIdx}
      onSelectMission={onSelectMission}
      dialogue={dialogue}
      mood={mood}
      hintText={`Tap the big colourful buttons! ${currentItem.letter} is for ${currentItem.word}!`}
      onExit={onExit}
    >
      {missionIdx === 0 && (
        <div className="space-y-4">
          {/* Cartoon Letter Poster Stage (inspired by uploaded "The Letter A" + "Y is for Yak") */}
          <div className="grid md:grid-cols-5 gap-4">
            <div className="md:col-span-2 rounded-[2rem] bg-white/95 p-6 shadow-xl text-center border-4 border-amber-300 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" /> +{coinsWon} Coins
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                    Goal: 3 Letters ({exploredLetters.length}/3)
                  </span>
                </div>

                <div className="flex items-center justify-center gap-4 my-1">
                  <SmilingCartoonLetter letter={currentItem.letter} color={currentItem.color} />
                  <div className="flex flex-col items-center">
                    <PictureCardArt name={currentItem.word} size={108} />
                  </div>
                </div>

                <h3 className="font-hero text-3xl text-slate-900 mt-2">
                  {currentItem.letter} is for {currentItem.word}!
                </h3>

                {/* Tappable cartoon word pills matching "The Letter A" card */}
                <div className="flex flex-wrap justify-center gap-2 mt-3">
                  {[currentItem.word, ...currentItem.extras].map((w) => (
                    <motion.button
                      key={w}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        soundEngine.playSfx('giggle');
                        soundEngine.speak(`${currentItem.letter} is for ${w}!`, 'bibi-bunny');
                        setCoinsWon((c) => c + 5);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-sky-100 hover:bg-amber-200 text-slate-900 font-extrabold text-sm cursor-pointer shadow-sm"
                    >
                      <span className="text-rose-600 font-black">{w[0]}</span>
                      {w.slice(1)}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 justify-center">
                <button
                  onClick={() => handleSelectLetter(selectedIdx)}
                  className="flex items-center gap-2 px-5 py-3 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-extrabold shadow-md cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" /> Hear It!
                </button>
                <button
                  onClick={() =>
                    onCompleteMission('alpha-explore', 100, 3, [
                      {
                        concept_id: `alpha-${currentItem.letter.toLowerCase()}`,
                        topic: 'Alphabets',
                        prompt: `${currentItem.letter} is for which word?`,
                        answer: currentItem.word,
                      },
                    ])
                  }
                  className="flex items-center gap-1.5 px-6 py-3 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 font-hero text-base shadow-lg cursor-pointer hover:scale-105 transition"
                >
                  <Sparkles className="w-5 h-5" />
                  Finish Level 1!
                </button>
              </div>
            </div>

            {/* Huge Colourful Smiling Letter Tiles */}
            <div className="md:col-span-3 rounded-[2rem] bg-white/95 p-5 shadow-xl border-4 border-emerald-200">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <h3 className="font-hero text-xl text-slate-800">
                  Tap Any Big Cartoon Letter!
                </h3>
                <button
                  onClick={() => {
                    soundEngine.playSfx('partyHorn');
                    soundEngine.speak(
                      `A, B, C, D, E, F, G! Sing along with me, ${profile.name}! A is for Apple, B is for Ball, C is for Cat!`,
                      'isa'
                    );
                    setMood('dancing');
                  }}
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-pink-500 to-amber-400 text-white font-hero text-xs sm:text-sm shadow cursor-pointer hover:scale-105 transition"
                >
                  Sing ABC Song!
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {ALPHABET_ITEMS.map((item, idx) => {
                  const active = idx === selectedIdx;
                  const seen = exploredLetters.includes(item.letter);
                  return (
                    <motion.button
                      key={item.letter}
                      whileHover={{ scale: 1.08, rotate: -2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleSelectLetter(idx)}
                      className={`py-3 px-2 rounded-3xl font-hero text-3xl text-white shadow-lg cursor-pointer relative transition flex flex-col items-center justify-center ${
                        active ? 'ring-4 ring-amber-400 scale-105' : ''
                      }`}
                      style={{ backgroundColor: item.color }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{item.letter}</span>
                        <PictureCardArt name={item.word} size={34} animate={false} />
                      </div>
                      <span className="block text-xs font-sans font-extrabold opacity-95 mt-0.5">{item.word}</span>
                      {seen && (
                        <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-300 text-xs text-slate-950 flex items-center justify-center font-black shadow">
                          ★
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          <VoiceTeacherWidget
            profileId={profile.id}
            explorerName={profile.name}
            characterName={profile.character_name}
            characterId="bibi-bunny"
            worldId={world.id}
            targetWord={currentItem.word}
            aiStatus={aiStatus}
            onSuccess={() => setMood('dancing')}
          />
        </div>
      )}

      {missionIdx === 1 && (
        <div className="rounded-[2rem] bg-white/95 p-8 shadow-2xl border-4 border-sky-200 text-center max-w-2xl mx-auto">
          <div className="text-xs font-extrabold uppercase text-emerald-600 mb-1">
            Level 2 • Question {matchRound + 1} of {MATCH_QUESTIONS.length}
          </div>
          <h3 className="font-hero text-3xl text-slate-900 mb-6">
            {MATCH_QUESTIONS[matchRound].prompt}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {MATCH_QUESTIONS[matchRound].options.map((opt, i) => (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (opt === MATCH_QUESTIONS[matchRound].target) {
                    soundEngine.playSfx('coin');
                    soundEngine.playSfx('giggle');
                    setMood('clapping');
                    if (matchRound + 1 >= MATCH_QUESTIONS.length) {
                      onCompleteMission('alpha-match', 100, 3, [
                        { concept_id: 'alpha-apple', topic: 'Alphabets', prompt: 'Which letter starts Apple?', answer: 'A' },
                      ]);
                    } else {
                      setMatchRound((r) => r + 1);
                      soundEngine.speak(`Woohoo! ${opt} is right! Next one!`, 'bibi-bunny');
                    }
                  } else {
                    soundEngine.playSfx('boing');
                    setMood('sad');
                    soundEngine.speak(`Boing! Try another colourful letter, ${profile.name}!`, 'bibi-bunny');
                  }
                }}
                style={{ backgroundColor: MARKER_COLORS[i % MARKER_COLORS.length] }}
                className="py-7 rounded-3xl text-white font-hero text-5xl shadow-xl cursor-pointer border-4 border-white"
              >
                {opt}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {missionIdx === 2 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-2xl border-4 border-amber-200 text-center max-w-xl mx-auto">
          <h3 className="font-hero text-2xl sm:text-3xl text-slate-900 mb-2">
            Level 3: Colour the Letter &ldquo;{traceLetter}&rdquo;!
          </h3>
          <p className="text-sm font-bold text-slate-600 mb-3">
            Pick a rainbow marker and trace over the big dotted letter!
          </p>

          <div className="flex justify-center gap-2 mb-3 flex-wrap">
            {['A', 'B', 'C', 'S', 'Y'].map((ch) => (
              <button
                key={ch}
                onClick={() => {
                  soundEngine.playSfx('boing');
                  setTraceLetter(ch);
                  setStrokePoints(0);
                  soundEngine.speak(`Trace ${ch}!`, 'bibi-bunny');
                }}
                className={`w-12 h-12 rounded-2xl font-hero text-2xl cursor-pointer shadow ${
                  traceLetter === ch ? 'bg-emerald-500 text-white scale-110' : 'bg-slate-100 text-slate-800'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="flex justify-center gap-2.5 mb-3">
            {MARKER_COLORS.map((col) => (
              <button
                key={col}
                onClick={() => {
                  soundEngine.playSfx('click');
                  setMarkerColor(col);
                }}
                className={`w-9 h-9 rounded-full cursor-pointer shadow ${
                  markerColor === col ? 'ring-4 ring-slate-900 scale-110' : ''
                }`}
                style={{ backgroundColor: col }}
              />
            ))}
          </div>

          <canvas
            ref={canvasRef}
            width={340}
            height={260}
            onPointerDown={(e) => {
              drawingRef.current = true;
              drawPoint(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (drawingRef.current) drawPoint(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerLeave={() => {
              drawingRef.current = false;
            }}
            className="mx-auto rounded-3xl border-4 border-dashed border-amber-300 bg-amber-50/40 touch-none cursor-crosshair"
          />

          <div className="mt-4 flex justify-center gap-3">
            <button
              onClick={() => {
                canvasRef.current?.getContext('2d')?.clearRect(0, 0, 340, 260);
                setStrokePoints(0);
              }}
              className="flex items-center gap-1.5 px-5 py-3 rounded-full bg-slate-100 font-extrabold text-slate-700 cursor-pointer"
            >
              <Eraser className="w-5 h-5" /> Clear
            </button>
            <button
              onClick={() => {
                if (strokePoints < 5) {
                  soundEngine.playSfx('boing');
                  soundEngine.speak('Draw on the letter with your magic marker first!', 'bibi-bunny');
                  return;
                }
                onCompleteMission('alpha-trace', 100, 3, [
                  { concept_id: 'alpha-trace-a', topic: 'Alphabets', prompt: 'What letter did you trace?', answer: traceLetter },
                ]);
              }}
              className="flex items-center gap-1.5 px-7 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-hero text-lg shadow-lg cursor-pointer hover:scale-105 transition"
            >
              <CheckCircle2 className="w-5 h-5" /> Complete Level 3!
            </button>
          </div>
        </div>
      )}

      {missionIdx === 3 && (
        <div className="rounded-[2rem] bg-white/95 p-8 shadow-2xl border-4 border-pink-200 text-center max-w-2xl mx-auto">
          <h3 className="font-hero text-3xl text-slate-900 mb-3">
            Level 4: Pookie Word Pop! Which word starts with &ldquo;S&rdquo;?
          </h3>
          <div className="grid sm:grid-cols-3 gap-4 mt-6">
            {['Sun', 'Apple', 'Ball'].map((opt, idx) => (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  if (opt === 'Sun') {
                    soundEngine.playSfx('coin');
                    onCompleteMission('alpha-quiz', 100, 3, [
                      { concept_id: 'alpha-sun', topic: 'Alphabets', prompt: 'Which word starts with S?', answer: 'Sun' },
                    ]);
                  } else {
                    soundEngine.playSfx('boing');
                    soundEngine.speak(`Listen for the Sss sound! Sss-un!`, 'bibi-bunny');
                  }
                }}
                style={{ backgroundColor: ['#eab308', '#ef4444', '#3b82f6'][idx] }}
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
