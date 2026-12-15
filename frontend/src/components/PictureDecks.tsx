import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Pic } from './Pic';
import { soundEngine } from '../audio/soundEngine';

type Card = { big: string; pic: string; say: string; count?: number };
const list = (s: string): Card[] => s.split(',').map((w) => ({ big: w, pic: w, say: `${w}! This is ${w}.` }));
const ABC = 'Apple,Ball,Cat,Dog,Elephant,Frog,Grapes,Hat,Ice cream,Juice,Kite,Lion,Moon,Nest,Owl,Penguin,Queen,Rainbow,Sun,Tree,Umbrella,Violin,Watch,Xylophone,Yarn,Zebra';
const NUMS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const DECKS: Record<string, { pic: string; cards: Card[] }> = {
  ABC: { pic: 'apple', cards: ABC.split(',').map((w) => ({ big: `${w[0]} ${w}`, pic: w, say: `${w[0]} is for ${w}!` })) },
  Numbers: { pic: 'fish', cards: NUMS.map((w, i) => ({ big: `${i + 1} ${w}`, pic: 'fish', count: i + 1, say: `${w}! ${w} fish.` })) },
  Fruits: { pic: 'strawberry', cards: list('Apple,Banana,Grapes,Orange,Strawberry,Watermelon,Mango,Pineapple,Cherry,Lemon') },
  Vegetables: { pic: 'carrot', cards: list('Carrot,Tomato,Potato,Corn,Broccoli,Cucumber,Eggplant,Onion,Pepper,Mushroom') },
  Animals: { pic: 'lion', cards: list('Cat,Dog,Lion,Elephant,Cow,Duck,Frog,Monkey,Rabbit,Bear,Giraffe,Horse') },
};

const say = (text: string, onEnd?: () => void) => {
  soundEngine.setSettings({ muted: false, voice_enabled: true });
  soundEngine.speak(text, 'isa', onEnd);
};

export const PictureDecks: React.FC = () => {
  const [deck, setDeck] = useState('ABC');
  const [active, setActive] = useState(-1);
  const cards = DECKS[deck].cards;
  const readFrom = (i: number) => {
    if (i >= cards.length) return setActive(-1);
    setActive(i);
    say(cards[i].say, () => window.setTimeout(() => readFrom(i + 1), 500));
  };
  return (
    <section className="mb-8 rounded-[2rem] bg-white/95 p-5 shadow-xl">
      <div className="flex flex-wrap gap-3 justify-center mb-4">
        {Object.entries(DECKS).map(([name, d]) => (
          <button key={name} onClick={() => { soundEngine.stopSpeech(); setActive(-1); setDeck(name); }}
            className={`flex items-center gap-2 px-5 py-3 rounded-3xl text-2xl font-black cursor-pointer ${deck === name ? 'bg-amber-400 scale-105' : 'bg-sky-100'}`}>
            <Pic name={d.pic} size={44} animate={false} />{name}
          </button>
        ))}
        <button onClick={() => readFrom(0)} className="px-6 py-3 rounded-3xl bg-emerald-500 text-white text-2xl font-black cursor-pointer">🔊 Read aloud</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <motion.button key={deck + c.big} whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.9, rotate: -5 }}
            animate={{ scale: active === i ? 1.12 : 1 }}
            onClick={() => { setActive(i); say(c.say); }}
            className={`rounded-[2rem] border-8 p-3 flex flex-col items-center gap-2 cursor-pointer ${active === i ? 'border-amber-400 bg-amber-100' : 'border-white bg-gradient-to-b from-pink-100 to-sky-100 shadow-lg'}`}>
            <span className="flex flex-wrap justify-center">
              {Array.from({ length: c.count ?? 1 }, (_, k) => <Pic key={k} name={c.pic} size={c.count ? 34 : 112} />)}
            </span>
            <span className="text-3xl font-black text-slate-800">{c.big}</span>
          </motion.button>
        ))}
      </div>
    </section>
  );
};
