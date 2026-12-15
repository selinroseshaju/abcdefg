import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CharacterId, CharacterMood } from '../../types/game';

interface CharacterSpriteProps {
  character?: CharacterId;
  mood?: CharacterMood;
  speaking?: boolean;
  size?: number;
  accentColor?: string;
  label?: string;
  className?: string;
  onClick?: () => void;
}

export const CharacterSprite: React.FC<CharacterSpriteProps> = ({
  character = 'milo',
  mood = 'idle',
  speaking = false,
  size = 150,
  accentColor = '#38bdf8',
  label,
  className = '',
  onClick,
}) => {
  const [blink, setBlink] = useState(false);
  const [reactBounce, setReactBounce] = useState(false);

  const handleTap = () => {
    setReactBounce(true);
    window.setTimeout(() => setReactBounce(false), 650);
    onClick?.();
  };

  useEffect(() => {
    const id = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 160);
    }, 3400);
    return () => clearInterval(id);
  }, []);

  const bodyVariants = {
    idle: { y: [0, -4, 0], rotate: 0, scale: 1 },
    happy: { y: [0, -7, 0], rotate: [-2, 2, -2], scale: 1.03 },
    laughing: { y: [0, -8, 0, -5, 0], rotate: [-4, 4, -4, 4, 0], scale: 1.04 },
    clapping: { y: [0, -6, 0], scale: [1, 1.05, 1] },
    dancing: { y: [0, -10, 0, -10, 0], rotate: [-8, 8, -8, 8, 0], x: [-4, 4, -4, 4, 0] },
    jumping: { y: [0, -26, 0], scaleY: [1, 1.08, 0.94, 1] },
    thinking: { rotate: -6, y: [0, -2, 0] },
    surprised: { y: [0, -12, 0], scale: [1, 1.1, 1.04] },
    sad: { y: 4, rotate: -3, scale: 0.96 },
    excited: { y: [0, -16, 0], rotate: [-5, 5, -5, 0], scale: 1.08 },
    talking: { y: [0, -3, 0], scale: [1, 1.02, 1] },
  };

  const activeMood: CharacterMood = reactBounce ? 'jumping' : speaking ? 'talking' : mood;

  return (
    <div
      onClick={onClick ? handleTap : undefined}
      className={`inline-flex flex-col items-center select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <motion.div
        animate={bodyVariants[activeMood]}
        transition={{
          duration: activeMood === 'jumping' || activeMood === 'dancing' || activeMood === 'excited' ? 0.75 : 2.6,
          repeat: activeMood === 'idle' || activeMood === 'talking' || activeMood === 'dancing' || activeMood === 'happy' || activeMood === 'clapping' ? Infinity : 1,
          ease: 'easeInOut',
        }}
        style={{ width: size, height: size }}
        className="relative drop-shadow-[0_12px_18px_rgba(15,23,42,0.22)]"
      >
        {character === 'milo' && (
          <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
            <defs>
              <radialGradient id="miloFur" cx="45%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#bae6fd" />
                <stop offset="60%" stopColor="#7dd3fc" />
                <stop offset="100%" stopColor="#818cf8" />
              </radialGradient>
              <radialGradient id="miloBelly" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#e0f2fe" />
              </radialGradient>
              <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#f59e0b" />
              </radialGradient>
            </defs>

            {/* Left & Right Magical Wings */}
            <motion.g
              animate={{ rotate: activeMood === 'sad' ? -12 : [-8, 12, -8] }}
              transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '62px 104px' }}
            >
              <path d="M62 104 C22 72, 14 114, 48 128 C34 142, 54 148, 68 122 Z" fill="rgba(255,255,255,0.82)" stroke="#bae6fd" strokeWidth="3" />
            </motion.g>
            <motion.g
              animate={{ rotate: activeMood === 'sad' ? 12 : [8, -12, 8] }}
              transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '138px 104px' }}
            >
              <path d="M138 104 C178 72, 186 114, 152 128 C166 142, 146 148, 132 122 Z" fill="rgba(255,255,255,0.82)" stroke="#bae6fd" strokeWidth="3" />
            </motion.g>

            {/* Ears / Tuft */}
            <ellipse cx="64" cy="48" rx="16" ry="24" transform="rotate(-22 64 48)" fill="#7dd3fc" stroke="#6366f1" strokeWidth="2.5" />
            <ellipse cx="64" cy="50" rx="8" ry="14" transform="rotate(-22 64 50)" fill="#fbcfe8" />
            <ellipse cx="136" cy="48" rx="16" ry="24" transform="rotate(22 136 48)" fill="#7dd3fc" stroke="#6366f1" strokeWidth="2.5" />
            <ellipse cx="136" cy="50" rx="8" ry="14" transform="rotate(22 136 50)" fill="#fbcfe8" />

            {/* Feet */}
            <ellipse cx="78" cy="176" rx="16" ry="10" fill="#6366f1" />
            <ellipse cx="122" cy="176" rx="16" ry="10" fill="#6366f1" />

            {/* Chubby Magical Body */}
            <ellipse cx="100" cy="134" rx="44" ry="42" fill="url(#miloFur)" stroke="#6366f1" strokeWidth="3" />
            <ellipse cx="100" cy="138" rx="28" ry="28" fill="url(#miloBelly)" />

            {/* Head */}
            <circle cx="100" cy="84" r="46" fill="url(#miloFur)" stroke="#6366f1" strokeWidth="3" />

            {/* Forehead Glowing Star */}
            <circle cx="100" cy="52" r="14" fill="rgba(253, 224, 71, 0.38)" />
            <polygon
              points="100,40 103,48 112,48 105,53 108,61 100,56 92,61 95,53 88,48 97,48"
              fill="url(#starGlow)"
              stroke="#b45309"
              strokeWidth="1.2"
            />

            {/* Rosy Cheeks */}
            <ellipse cx="70" cy="96" rx="9" ry="5.5" fill="#f9a8d4" opacity="0.7" />
            <ellipse cx="130" cy="96" rx="9" ry="5.5" fill="#f9a8d4" opacity="0.7" />

            {/* Expressive Eyes */}
            {blink ? (
              <>
                <path d="M72 82 Q80 88 88 82" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M112 82 Q120 88 128 82" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="80" cy="82" r={activeMood === 'surprised' ? 12 : 10.5} fill="#0f172a" />
                <circle cx="120" cy="82" r={activeMood === 'surprised' ? 12 : 10.5} fill="#0f172a" />
                <circle cx="83" cy="78" r="4" fill="#ffffff" />
                <circle cx="123" cy="78" r="4" fill="#ffffff" />
                <circle cx="76" cy="86" r="2" fill="#ffffff" />
                <circle cx="116" cy="86" r="2" fill="#ffffff" />
              </>
            )}

            {/* Mouth (morphs for talking, happy, surprised, sad) */}
            {speaking ? (
              <motion.ellipse
                cx="100"
                cy="101"
                rx="9"
                ry="7"
                fill="#be123c"
                stroke="#1e293b"
                strokeWidth="2"
                animate={{ ry: [3, 8, 4, 7, 3] }}
                transition={{ duration: 0.32, repeat: Infinity }}
              />
            ) : activeMood === 'surprised' ? (
              <circle cx="100" cy="102" r="7" fill="#be123c" stroke="#1e293b" strokeWidth="2.5" />
            ) : activeMood === 'sad' ? (
              <path d="M90 105 Q100 97 110 105" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
            ) : (
              <path d="M88 98 Q100 110 112 98" fill="none" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
            )}

            {/* Arms */}
            <motion.ellipse
              cx="56"
              cy="132"
              rx="13"
              ry="9"
              fill="#7dd3fc"
              stroke="#6366f1"
              strokeWidth="2.5"
              animate={activeMood === 'clapping' ? { x: [0, 26, 0], y: [0, -10, 0] } : activeMood === 'excited' ? { rotate: -35, y: -14 } : {}}
              transition={{ duration: 0.35, repeat: activeMood === 'clapping' ? Infinity : 0 }}
            />
            <motion.ellipse
              cx="144"
              cy="132"
              rx="13"
              ry="9"
              fill="#7dd3fc"
              stroke="#6366f1"
              strokeWidth="2.5"
              animate={activeMood === 'clapping' ? { x: [0, -26, 0], y: [0, -10, 0] } : activeMood === 'excited' ? { rotate: 35, y: -14 } : {}}
              transition={{ duration: 0.35, repeat: activeMood === 'clapping' ? Infinity : 0 }}
            />

            {activeMood === 'thinking' && (
              <g>
                <circle cx="152" cy="52" r="4" fill="#fff" stroke="#94a3b8" strokeWidth="1.5" />
                <circle cx="164" cy="39" r="7" fill="#fff" stroke="#94a3b8" strokeWidth="1.5" />
              </g>
            )}
          </svg>
        )}

        {character === 'bibi-bunny' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <ellipse cx="75" cy="40" rx="14" ry="34" transform="rotate(-10 75 40)" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
            <ellipse cx="75" cy="42" rx="7" ry="22" transform="rotate(-10 75 42)" fill="#fda4af" />
            <ellipse cx="125" cy="40" rx="14" ry="34" transform="rotate(10 125 40)" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
            <ellipse cx="125" cy="42" rx="7" ry="22" transform="rotate(10 125 42)" fill="#fda4af" />
            <ellipse cx="100" cy="140" rx="40" ry="38" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
            <path d="M68 122 Q100 138 132 122 L126 138 Q100 150 74 138 Z" fill="#10b981" />
            <circle cx="100" cy="90" r="42" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
            <ellipse cx="74" cy="100" rx="8" ry="5" fill="#fda4af" />
            <ellipse cx="126" cy="100" rx="8" ry="5" fill="#fda4af" />
            {blink ? (
              <>
                <line x1="76" y1="86" x2="88" y2="86" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="112" y1="86" x2="124" y2="86" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="82" cy="86" r="8.5" fill="#1e293b" />
                <circle cx="118" cy="86" r="8.5" fill="#1e293b" />
                <circle cx="84" cy="83" r="3" fill="#fff" />
                <circle cx="120" cy="83" r="3" fill="#fff" />
              </>
            )}
            <polygon points="95,97 105,97 100,103" fill="#fb7185" />
            {speaking ? (
              <ellipse cx="100" cy="111" rx="7" ry="5" fill="#be123c" />
            ) : (
              <path d="M90 109 Q100 117 110 109" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
            )}
          </svg>
        )}

        {character === 'tiko-turtle' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <ellipse cx="100" cy="132" rx="52" ry="42" fill="#15803d" stroke="#14532d" strokeWidth="3.5" />
            <polygon points="100,102 122,120 114,148 86,148 78,120" fill="#4ade80" opacity="0.55" />
            <circle cx="100" cy="78" r="38" fill="#86efac" stroke="#15803d" strokeWidth="3" />
            {/* Round golden glasses */}
            <circle cx="83" cy="75" r="13" fill="rgba(255,255,255,0.45)" stroke="#f59e0b" strokeWidth="3.5" />
            <circle cx="117" cy="75" r="13" fill="rgba(255,255,255,0.45)" stroke="#f59e0b" strokeWidth="3.5" />
            <line x1="96" y1="75" x2="104" y2="75" stroke="#f59e0b" strokeWidth="3.5" />
            <circle cx="83" cy="75" r={blink ? 1.5 : 6.5} fill="#0f172a" />
            <circle cx="117" cy="75" r={blink ? 1.5 : 6.5} fill="#0f172a" />
            <circle cx="85" cy="73" r="2.2" fill="#fff" />
            <circle cx="119" cy="73" r="2.2" fill="#fff" />
            {speaking ? (
              <ellipse cx="100" cy="97" rx="8" ry="5" fill="#be123c" />
            ) : (
              <path d="M88 94 Q100 104 112 94" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            )}
          </svg>
        )}

        {character === 'luna-fairy' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <path d="M68 106 C20 64, 18 124, 62 132 Z" fill="rgba(244,114,182,0.75)" stroke="#fdf2f8" strokeWidth="3" />
            <path d="M132 106 C180 64, 182 124, 138 132 Z" fill="rgba(56,189,248,0.75)" stroke="#fdf2f8" strokeWidth="3" />
            <path d="M72 120 L128 120 L140 175 L60 175 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="3" />
            <circle cx="100" cy="82" r="38" fill="#fde68a" stroke="#d97706" strokeWidth="2.5" />
            <path d="M62 80 Q100 32 138 80" fill="#a855f7" />
            {/* Flower crown */}
            <circle cx="80" cy="54" r="7" fill="#f472b6" />
            <circle cx="100" cy="49" r="8" fill="#fbbf24" />
            <circle cx="120" cy="54" r="7" fill="#38bdf8" />
            <circle cx="84" cy="84" r={blink ? 1.5 : 7.5} fill="#0f172a" />
            <circle cx="116" cy="84" r={blink ? 1.5 : 7.5} fill="#0f172a" />
            <circle cx="86" cy="81" r="2.5" fill="#fff" />
            <circle cx="118" cy="81" r="2.5" fill="#fff" />
            {speaking ? (
              <ellipse cx="100" cy="102" rx="7" ry="5" fill="#be123c" />
            ) : (
              <path d="M89 100 Q100 109 111 100" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
            )}
          </svg>
        )}

        {character === 'professor-owl' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <ellipse cx="100" cy="118" rx="52" ry="56" fill="#d97706" stroke="#78350f" strokeWidth="3.5" />
            <ellipse cx="100" cy="134" rx="34" ry="34" fill="#fef3c7" />
            {/* Wizard hat */}
            <polygon points="100,14 66,64 134,64" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3" />
            <ellipse cx="100" cy="64" rx="44" ry="9" fill="#1d4ed8" />
            <circle cx="100" cy="42" r="6" fill="#fde047" />
            {/* Big Owl Eyes */}
            <circle cx="80" cy="92" r="18" fill="#fff" stroke="#92400e" strokeWidth="3" />
            <circle cx="120" cy="92" r="18" fill="#fff" stroke="#92400e" strokeWidth="3" />
            <circle cx="80" cy="92" r={blink ? 1.5 : 8} fill="#0f172a" />
            <circle cx="120" cy="92" r={blink ? 1.5 : 8} fill="#0f172a" />
            <circle cx="82" cy="89" r="3" fill="#fff" />
            <circle cx="122" cy="89" r="3" fill="#fff" />
            <polygon points="93,102 107,102 100,115" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
          </svg>
        )}

        {character === 'captain-splash' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <ellipse cx="100" cy="122" rx="48" ry="44" fill="#06b6d4" stroke="#0e7490" strokeWidth="3" />
            <ellipse cx="100" cy="132" rx="30" ry="28" fill="#cffafe" />
            <circle cx="100" cy="84" r="40" fill="#22d3ee" stroke="#0e7490" strokeWidth="3" />
            {/* Captain Hat */}
            <rect x="68" y="34" width="64" height="22" rx="8" fill="#ffffff" stroke="#0369a1" strokeWidth="3" />
            <path d="M62 56 Q100 48 138 56 Z" fill="#0284c7" />
            <circle cx="100" cy="44" r="5" fill="#fbbf24" />
            <circle cx="83" cy="84" r={blink ? 1.5 : 8} fill="#0f172a" />
            <circle cx="117" cy="84" r={blink ? 1.5 : 8} fill="#0f172a" />
            <circle cx="85" cy="81" r="3" fill="#fff" />
            <circle cx="119" cy="81" r="3" fill="#fff" />
            {speaking ? (
              <ellipse cx="100" cy="103" rx="8" ry="5" fill="#be123c" />
            ) : (
              <path d="M88 100 Q100 110 112 100" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            )}
          </svg>
        )}

        {character === 'isa' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <circle cx="100" cy="100" r="76" fill="rgba(255,255,255,0.22)" />
            {/* Friendly Explorer ISA */}
            <path d="M68 122 L132 122 L144 178 L56 178 Z" fill="#f43f5e" stroke="#be123c" strokeWidth="3" />
            <circle cx="100" cy="84" r="40" fill="#fed7aa" stroke="#ea580c" strokeWidth="2.5" />
            {/* Hair + Leaf Sprout Hat */}
            <path d="M60 80 Q100 30 140 80 Q122 58 100 62 Q78 58 60 80 Z" fill="#451a03" />
            <path d="M100 42 Q112 22 126 28 Q116 44 100 42 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
            <circle cx="84" cy="86" r={blink ? 1.5 : 7} fill="#0f172a" />
            <circle cx="116" cy="86" r={blink ? 1.5 : 7} fill="#0f172a" />
            <circle cx="86" cy="83" r="2.5" fill="#fff" />
            <circle cx="118" cy="83" r="2.5" fill="#fff" />
            <ellipse cx="72" cy="96" rx="7" ry="4" fill="#fb7185" opacity="0.55" />
            <ellipse cx="128" cy="96" rx="7" ry="4" fill="#fb7185" opacity="0.55" />
            {/* Waving hand */}
            <motion.circle
              cx="154"
              cy="122"
              r="11"
              fill="#fed7aa"
              stroke="#ea580c"
              strokeWidth="2.5"
              animate={{ y: [0, -14, 0], rotate: [0, 18, 0] }}
              transition={{ duration: 1.1, repeat: Infinity }}
            />
            {speaking ? (
              <motion.ellipse
                cx="100"
                cy="103"
                rx="8.5"
                ry="6"
                fill="#be123c"
                stroke="#0f172a"
                strokeWidth="2"
                animate={{ ry: [2.5, 8.5, 4, 7.5, 3], rx: [7.5, 9, 8, 9, 7.5] }}
                transition={{ duration: 0.28, repeat: Infinity }}
              />
            ) : (
              <path d="M88 100 Q100 112 112 100" fill="none" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
            )}
          </svg>
        )}

        {character === 'dino' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <polygon points="82,42 96,52 80,62" fill="#f59e0b" />
            <polygon points="68,62 84,72 68,84" fill="#f59e0b" />
            <ellipse cx="104" cy="130" rx="46" ry="42" fill="#4ade80" stroke="#16a34a" strokeWidth="3" />
            <ellipse cx="108" cy="136" rx="28" ry="26" fill="#fef08a" />
            <circle cx="106" cy="80" r="38" fill="#4ade80" stroke="#16a34a" strokeWidth="3" />
            <circle cx="94" cy="76" r={blink ? 1.5 : 7} fill="#0f172a" />
            <circle cx="122" cy="76" r={blink ? 1.5 : 7} fill="#0f172a" />
            <circle cx="96" cy="73" r="2.5" fill="#fff" />
            <circle cx="124" cy="73" r="2.5" fill="#fff" />
            <path d="M96 96 Q110 106 126 94" fill="none" stroke="#14532d" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        )}

        {character === 'butterfly' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <motion.g
              animate={{ scaleX: [1, 0.72, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              style={{ transformOrigin: '100px 100px' }}
            >
              <ellipse cx="62" cy="82" rx="42" ry="34" fill="#f472b6" stroke="#db2777" strokeWidth="3" />
              <ellipse cx="138" cy="82" rx="42" ry="34" fill="#f472b6" stroke="#db2777" strokeWidth="3" />
              <ellipse cx="68" cy="128" rx="32" ry="26" fill="#38bdf8" stroke="#0284c7" strokeWidth="3" />
              <ellipse cx="132" cy="128" rx="32" ry="26" fill="#38bdf8" stroke="#0284c7" strokeWidth="3" />
            </motion.g>
            <rect x="90" y="68" width="20" height="72" rx="10" fill="#fde047" stroke="#ca8a04" strokeWidth="3" />
            <circle cx="95" cy="86" r="4" fill="#0f172a" />
            <circle cx="105" cy="86" r="4" fill="#0f172a" />
            <path d="M94 98 Q100 104 106 98" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}

        {character === 'flying-star' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <polygon
              points="100,24 122,72 174,78 135,114 146,166 100,140 54,166 65,114 26,78 78,72"
              fill="#fde047"
              stroke="#f59e0b"
              strokeWidth="4"
            />
            <circle cx="86" cy="96" r={blink ? 1.5 : 6.5} fill="#0f172a" />
            <circle cx="114" cy="96" r={blink ? 1.5 : 6.5} fill="#0f172a" />
            <circle cx="88" cy="93" r="2.2" fill="#fff" />
            <circle cx="116" cy="93" r="2.2" fill="#fff" />
            <path d="M88 112 Q100 124 112 112" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        )}

        {character === 'mochi-bear' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <defs>
              <radialGradient id="mochiFur" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="65%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
              </radialGradient>
            </defs>
            {/* Round Pookie Bear Ears */}
            <circle cx="62" cy="48" r="18" fill="url(#mochiFur)" stroke="#b45309" strokeWidth="3" />
            <circle cx="62" cy="48" r="9" fill="#fbcfe8" />
            <circle cx="138" cy="48" r="18" fill="url(#mochiFur)" stroke="#b45309" strokeWidth="3" />
            <circle cx="138" cy="48" r="9" fill="#fbcfe8" />
            {/* Tiny Pink Bow */}
            <polygon points="84,32 100,40 84,48" fill="#ec4899" />
            <polygon points="116,32 100,40 116,48" fill="#ec4899" />
            <circle cx="100" cy="40" r="5" fill="#fbcfe8" />
            {/* Chubby Body */}
            <ellipse cx="100" cy="138" rx="44" ry="40" fill="url(#mochiFur)" stroke="#b45309" strokeWidth="3" />
            <ellipse cx="100" cy="142" rx="26" ry="24" fill="#fef3c7" />
            {/* Big Glossy Pookie Head */}
            <circle cx="100" cy="88" r="44" fill="url(#mochiFur)" stroke="#b45309" strokeWidth="3" />
            <ellipse cx="100" cy="100" rx="18" ry="13" fill="#fef3c7" />
            <ellipse cx="70" cy="96" rx="10" ry="6" fill="#fda4af" opacity="0.8" />
            <ellipse cx="130" cy="96" rx="10" ry="6" fill="#fda4af" opacity="0.8" />
            {/* Huge Sparkling Anime Eyes */}
            <circle cx="80" cy="82" r={blink ? 2 : 11} fill="#0f172a" />
            <circle cx="120" cy="82" r={blink ? 2 : 11} fill="#0f172a" />
            {!blink && (
              <>
                <circle cx="84" cy="77" r="4.2" fill="#fff" />
                <circle cx="124" cy="77" r="4.2" fill="#fff" />
                <circle cx="76" cy="87" r="2.2" fill="#fff" />
                <circle cx="116" cy="87" r="2.2" fill="#fff" />
              </>
            )}
            <ellipse cx="100" cy="94" rx="5" ry="3.5" fill="#78350f" />
            <path d="M92 102 Q100 110 108 102" fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          </svg>
        )}

        {character === 'boba-duck' && (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <defs>
              <radialGradient id="bobaGlow" cx="42%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="60%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#eab308" />
              </radialGradient>
            </defs>
            <ellipse cx="100" cy="136" rx="44" ry="38" fill="url(#bobaGlow)" stroke="#ca8a04" strokeWidth="3" />
            <circle cx="100" cy="84" r="42" fill="url(#bobaGlow)" stroke="#ca8a04" strokeWidth="3" />
            {/* Cute Sprout Tuft */}
            <path d="M100 42 Q94 24 108 26 Q104 38 100 42 Z" fill="#22c55e" />
            {/* Glossy Pookie Eyes */}
            <circle cx="80" cy="80" r={blink ? 2 : 10.5} fill="#0f172a" />
            <circle cx="120" cy="80" r={blink ? 2 : 10.5} fill="#0f172a" />
            {!blink && (
              <>
                <circle cx="83" cy="76" r="4" fill="#fff" />
                <circle cx="123" cy="76" r="4" fill="#fff" />
              </>
            )}
            <ellipse cx="68" cy="92" rx="9" ry="5.5" fill="#fb7185" opacity="0.7" />
            <ellipse cx="132" cy="92" rx="9" ry="5.5" fill="#fb7185" opacity="0.7" />
            {/* Cute Duck Beak */}
            <ellipse cx="100" cy="96" rx="16" ry="9" fill="#fb923c" stroke="#c2410c" strokeWidth="2.5" />
            <path d="M90 96 Q100 103 110 96" fill="none" stroke="#9a3412" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}
      </motion.div>

      {label && (
        <span
          className="mt-1 px-3 py-0.5 rounded-full text-xs font-extrabold text-white shadow-sm"
          style={{ backgroundColor: accentColor }}
        >
          {label}
        </span>
      )}
    </div>
  );
};
