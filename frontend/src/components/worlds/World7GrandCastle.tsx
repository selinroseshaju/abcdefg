import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Music, Eraser, Sparkles, Heart, BookOpen } from 'lucide-react';
import { WORLDS } from '../../data/worlds';
import { CharacterMood, Profile } from '../../types/game';
import { WorldLayout } from './WorldLayout';
import { CrystalScene3D } from '../three/CrystalScene3D';
import { CharacterSprite } from '../characters/CharacterSprite';
import { soundEngine } from '../../audio/soundEngine';

const XYLOPHONE_KEYS = [
  { note: 'Do', freq: 261.63, color: '#ef4444' },
  { note: 'Re', freq: 293.66, color: '#f97316' },
  { note: 'Mi', freq: 329.63, color: '#eab308' },
  { note: 'Fa', freq: 349.23, color: '#22c55e' },
  { note: 'Sol', freq: 392.0, color: '#3b82f6' },
  { note: 'La', freq: 440.0, color: '#8b5cf6' },
];

interface World7Props {
  profile: Profile;
  missionIdx: number;
  onSelectMission: (idx: number) => void;
  onCompleteMission: (missionId: string, score: number, stars: number, concepts: { concept_id: string; topic: string; prompt: string; answer: string }[]) => void;
  onExit: () => void;
}

export const World7GrandCastle: React.FC<World7Props> = ({
  profile,
  missionIdx,
  onSelectMission,
  onCompleteMission,
  onExit,
}) => {
  const world = WORLDS[6];
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [dialogue, setDialogue] = useState(
    `Welcome to the Grand Knowledge Castle, ${profile.name}! Complete the final challenges to rebuild the Crystal of Knowledge!`
  );

  // Mission 2: Art Studio Canvas
  const artCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState('#ec4899');

  // Mission 3: Final Crystal Restoration
  const [crystalRestored, setCrystalRestored] = useState(false);

  const playNote = (note: string, freq: number) => {
    soundEngine.playSfx('click');
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx && !profile.muted) {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.55);
    }
    setDialogue(`Musical note: ${note}! Lovely rhythm, ${profile.name}!`);
  };

  const paintArt = (clientX: number, clientY: number) => {
    const canvas = artCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = brushColor;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <WorldLayout
      world={world}
      profile={profile}
      activeMissionIdx={missionIdx}
      onSelectMission={onSelectMission}
      dialogue={dialogue}
      mood={mood}
      hintText="Have fun with rhyming words, play the rainbow xylophone, paint a picture, and unite the Crystal!"
      onExit={onExit}
    >
      {missionIdx === 0 && (
        <div className="rounded-3xl bg-white/95 p-7 shadow-xl text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-extrabold mb-2">
            <BookOpen className="w-4 h-4" />
            LANGUAGE &amp; RHYMING LIBRARY
          </div>
          <h3 className="font-display text-2xl font-bold text-slate-900 mb-3">
            Which word RHYMES with &ldquo;STAR&rdquo;?
          </h3>
          <div className="grid grid-cols-3 gap-4 my-5">
            {['Car', 'Tree', 'Fish'].map((w) => (
              <button
                key={w}
                onClick={() => {
                  if (w === 'Car') {
                    soundEngine.playSfx('excellent');
                    setMood('clapping');
                    onCompleteMission('cas-language', 100, 3, [
                      { concept_id: 'lang-rhyme-star', topic: 'Language', prompt: 'Which word rhymes with STAR?', answer: 'Car' },
                    ]);
                  } else {
                    soundEngine.playSfx('wrong');
                    setDialogue('Listen to the ending sound of St-AR... C-AR!');
                  }
                }}
                className="py-5 rounded-2xl bg-violet-100 hover:bg-violet-200 text-violet-950 font-display font-bold text-2xl cursor-pointer"
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      )}

      {missionIdx === 1 && (
        <div className="grid md:grid-cols-2 gap-5">
          {/* Music Room */}
          <div className="rounded-3xl bg-white/95 p-6 shadow-xl text-center">
            <div className="inline-flex items-center gap-1.5 text-amber-600 font-extrabold text-xs uppercase mb-2">
              <Music className="w-4 h-4" /> Castle Music Room
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 mb-4">Play the Rainbow Xylophone!</h3>
            <div className="flex justify-center items-end gap-2 h-44">
              {XYLOPHONE_KEYS.map((k, idx) => (
                <motion.button
                  key={k.note}
                  whileTap={{ scaleY: 0.92 }}
                  onClick={() => playNote(k.note, k.freq)}
                  style={{ backgroundColor: k.color, height: `${150 - idx * 12}px` }}
                  className="w-12 rounded-2xl text-white font-display font-bold shadow-lg flex items-end justify-center pb-3 cursor-pointer"
                >
                  {k.note}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Art Studio */}
          <div className="rounded-3xl bg-white/95 p-6 shadow-xl text-center">
            <h3 className="font-display text-xl font-bold text-slate-900 mb-2">Castle Art Studio</h3>
            <div className="flex justify-center gap-2 mb-3">
              {['#ec4899', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6'].map((c) => (
                <button
                  key={c}
                  onClick={() => setBrushColor(c)}
                  className={`w-8 h-8 rounded-full cursor-pointer ${brushColor === c ? 'ring-4 ring-slate-900' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <button
                onClick={() => artCanvasRef.current?.getContext('2d')?.clearRect(0, 0, 320, 200)}
                className="px-3 py-1 rounded-full bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
            <canvas
              ref={artCanvasRef}
              width={320}
              height={200}
              onPointerDown={(e) => {
                drawingRef.current = true;
                paintArt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (drawingRef.current) paintArt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                drawingRef.current = false;
              }}
              onPointerLeave={() => {
                drawingRef.current = false;
              }}
              className="mx-auto rounded-2xl border-2 border-slate-200 bg-amber-50/30 touch-none cursor-crosshair"
            />
            <button
              onClick={() =>
                onCompleteMission('cas-arts', 100, 3, [
                  { concept_id: 'arts-music-rhythm', topic: 'Creative Arts', prompt: 'Name the first three musical notes!', answer: 'Do, Re, Mi' },
                ])
              }
              className="mt-4 px-6 py-2.5 rounded-full bg-pink-500 text-white font-display font-bold shadow cursor-pointer"
            >
              Save Masterpiece &amp; Music
            </button>
          </div>
        </div>
      )}

      {missionIdx === 2 && (
        <div className="rounded-[2rem] bg-white/95 p-7 shadow-2xl border-4 border-rose-200 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-extrabold mb-2">
            <Heart className="w-4 h-4" /> LEVEL 3: KINDNESS CHOICE
          </div>
          <h3 className="font-hero text-2xl sm:text-3xl text-slate-900 mb-3">
            A friend dropped their crayons! What should we do?
          </h3>
          <div className="grid sm:grid-cols-3 gap-3 my-5">
            {[
              { label: 'Help pick them up kindly!', good: true },
              { label: 'Walk past', good: false },
              { label: 'Hide them', good: false },
            ].map((opt) => (
              <button
                key={opt.label}
                onClick={() => {
                  if (opt.good) {
                    soundEngine.playSfx('coin');
                    onCompleteMission('cas-manners', 100, 3, [
                      { concept_id: 'life-kindness', topic: 'Life Skills', prompt: 'How do we help a friend?', answer: 'Help pick it up kindly' },
                    ]);
                  } else {
                    soundEngine.playSfx('boing');
                    soundEngine.speak('Think about kindness! Help your friend!', 'isa');
                  }
                }}
                className="p-5 rounded-3xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 font-extrabold text-slate-900 cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {missionIdx === 3 && (
        <div className="rounded-3xl bg-white/95 p-7 shadow-2xl text-center">
          {!crystalRestored ? (
            <>
              <h3 className="font-hero text-3xl text-slate-900 mb-3">
                LEVEL 4 FINALE: Tap to Restore the Crystal of Knowledge!
              </h3>
              <button
                onClick={() => {
                  setCrystalRestored(true);
                  setMood('dancing');
                  soundEngine.startMusic('victory');
                  soundEngine.playSfx('partyHorn');
                  soundEngine.playSfx('applause');
                  confetti({ particleCount: 150, spread: 110, origin: { y: 0.55 } });
                  onCompleteMission('cas-finale', 100, 3, [
                    { concept_id: 'castle-crystal', topic: 'Finale', prompt: 'What did we restore together?', answer: 'Crystal of Knowledge' },
                  ]);
                }}
                className="mt-4 px-10 py-5 rounded-full bg-gradient-to-r from-amber-400 via-pink-500 to-violet-500 text-white font-hero text-2xl shadow-2xl cursor-pointer hover:scale-105 transition"
              >
                RESTORE THE CRYSTAL!
              </button>
            </>
          ) : (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-amber-600 mb-2">
                WONDERWORLD IS RESTORED, {profile.name.toUpperCase()}!
              </h2>
              <p className="font-bold text-slate-700 mb-3">
                The Crystal of Knowledge shines bright again! All six companions celebrate with you!
              </p>
              <CrystalScene3D restoredCount={7} shattered={false} heightClass="h-52" />
              <div className="flex flex-wrap justify-center gap-3 mt-2">
                <CharacterSprite character="milo" mood="dancing" size={90} label={profile.character_name} />
                <CharacterSprite character="bibi-bunny" mood="clapping" size={85} label="Bibi" />
                <CharacterSprite character="tiko-turtle" mood="happy" size={85} label="Tiko" />
                <CharacterSprite character="luna-fairy" mood="excited" size={85} label="Luna" />
                <CharacterSprite character="professor-owl" mood="happy" size={85} label="Prof. Owl" />
                <CharacterSprite character="captain-splash" mood="dancing" size={85} label="Splash" />
              </div>
              <div className="mt-4 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-amber-100 text-amber-900 font-extrabold">
                <Sparkles className="w-4 h-4" />
                Grand Crystal Finale Complete!
              </div>
            </motion.div>
          )}
        </div>
      )}
    </WorldLayout>
  );
};
