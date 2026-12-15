import React from 'react';
export const PICS: Record<string, string> = {"apple": "apple", "banana": "banana", "grapes": "grapes", "orange": "orange", "strawberry": "strawberry", "watermelon": "watermelon", "mango": "mango", "pineapple": "pineapple", "cherry": "cherry", "lemon": "lemon", "carrot": "carrot", "tomato": "tomato", "potato": "potato", "corn": "corn", "broccoli": "broccoli", "cucumber": "cucumber", "eggplant": "eggplant", "onion": "onion", "pepper": "pepper", "mushroom": "mushroom", "cat": "cat", "dog": "dog", "lion": "lion", "elephant": "elephant", "cow": "cow", "duck": "duck", "frog": "frog", "monkey": "monkey", "rabbit": "rabbit", "bear": "bear", "giraffe": "giraffe", "horse": "horse", "fish": "fish", "clownfish": "clownfish", "blowfish": "blowfish", "dolphin": "dolphin", "octopus": "octopus", "turtle": "turtle", "whale": "whale", "crab": "crab", "ball": "ball", "hat": "hat", "ice cream": "ice-cream", "juice": "juice", "kite": "kite", "moon": "moon", "nest": "nest", "owl": "owl", "penguin": "penguin", "queen": "queen", "rainbow": "rainbow", "sun": "sun", "tree": "tree", "umbrella": "umbrella", "violin": "violin", "watch": "watch", "xylophone": "xylophone", "yarn": "yarn", "zebra": "zebra", "car": "car", "star": "star", "flower": "flower", "bee": "bee", "butterfly": "butterfly", "balloon": "balloon", "bird": "bird", "boat": "boat", "egg": "egg", "house": "house"};
export const findPic = (name: string) => {
  const k = name.toLowerCase().trim();
  return PICS[k] ?? PICS[k.replace(/ies$/, 'y')] ?? PICS[k.replace(/(o)es$/, '$1')] ?? PICS[k.replace(/s$/, '')];
};
export const Pic: React.FC<{ name: string; size?: number; animate?: boolean }> = ({ name, size = 96, animate = true }) => (
  <img src={`/assets/pics/${findPic(name) ?? 'star'}.webp`} alt={name} width={size} height={size}
    className={`inline-block select-none drop-shadow-lg ${animate ? 'pookie-bob' : ''}`} draggable={false} />
);
