import { Pic, findPic } from './Pic';
import React from 'react';
import { motion } from 'framer-motion';

interface PictureCardArtProps {
  name: string;
  size?: number;
  animate?: boolean;
  className?: string;
}

export const PictureCardArt: React.FC<PictureCardArtProps> = ({
  name,
  size = 112,
  animate = true,
  className = '',
}) => {
  if (findPic(name)) return <Pic name={name} size={size}  />;
  const key = name.toLowerCase().trim();

  const renderSvg = () => {
    // FRUITS & ALPHABET A, G, P, S, W, B, M, O
    if (key.includes('apple')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <defs>
            <radialGradient id="appleGrad" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#ff7b7b" />
              <stop offset="55%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#b91c1c" />
            </radialGradient>
          </defs>
          <rect x="56" y="16" width="8" height="20" rx="4" fill="#78350f" />
          <path d="M62 24 Q78 8 92 18 Q80 34 62 28 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <path
            d="M60 32 C32 26, 18 52, 24 80 C30 105, 52 108, 60 100 C68 108, 90 105, 96 80 C102 52, 88 26, 60 32 Z"
            fill="url(#appleGrad)"
            stroke="#991b1b"
            strokeWidth="2.5"
          />
          <ellipse cx="42" cy="52" rx="8" ry="15" transform="rotate(-18 42 52)" fill="rgba(255,255,255,0.42)" />
          {/* Cute pookie face */}
          <circle cx="48" cy="68" r="4.5" fill="#0f172a" />
          <circle cx="72" cy="68" r="4.5" fill="#0f172a" />
          <circle cx="49.5" cy="66.5" r="1.6" fill="#fff" />
          <circle cx="73.5" cy="66.5" r="1.6" fill="#fff" />
          <path d="M52 78 Q60 85 68 78" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('banana')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <path
            d="M28 76 C44 96, 86 88, 96 34 C99 24, 90 18, 84 26 C74 64, 48 74, 28 62 C20 58, 20 68, 28 76 Z"
            fill="#facc15"
            stroke="#ca8a04"
            strokeWidth="3"
          />
          <rect x="86" y="18" width="7" height="10" rx="2" fill="#78350f" transform="rotate(20 86 18)" />
          <circle cx="62" cy="66" r="3.5" fill="#0f172a" />
          <circle cx="76" cy="58" r="3.5" fill="#0f172a" />
          <path d="M66 72 Q73 75 78 68" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('mango')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <defs>
            <linearGradient id="mangoGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="60%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#84cc16" />
            </linearGradient>
          </defs>
          <path d="M64 20 Q78 8 88 18 Q76 30 64 24 Z" fill="#22c55e" />
          <path d="M60 24 C34 26, 26 58, 36 84 C44 102, 72 104, 84 82 C96 58, 86 24, 60 24 Z" fill="url(#mangoGrad)" stroke="#c2410c" strokeWidth="2.5" />
          <circle cx="52" cy="60" r="4" fill="#0f172a" />
          <circle cx="70" cy="60" r="4" fill="#0f172a" />
          <path d="M55 71 Q61 77 67 71" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('strawberry')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <path d="M36 32 Q60 16 84 32 L72 42 L60 34 L48 42 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <path d="M32 40 C28 66, 46 100, 60 104 C74 100, 92 66, 88 40 C76 30, 44 30, 32 40 Z" fill="#f43f5e" stroke="#be123c" strokeWidth="2.5" />
          {[[44, 54], [76, 54], [60, 48], [48, 76], [72, 76], [60, 88]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="2" ry="3.2" fill="#fef08a" />
          ))}
          <circle cx="50" cy="64" r="4" fill="#0f172a" />
          <circle cx="70" cy="64" r="4" fill="#0f172a" />
          <path d="M54 73 Q60 78 66 73" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('watermelon')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <path d="M18 52 A42 42 0 0 0 102 52 Z" fill="#16a34a" stroke="#14532d" strokeWidth="2.5" />
          <path d="M24 52 A36 36 0 0 0 96 52 Z" fill="#bbf7d0" />
          <path d="M28 52 A32 32 0 0 0 92 52 Z" fill="#f43f5e" />
          {[[44, 62], [60, 72], [76, 62], [52, 68], [68, 68]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="2" ry="3" fill="#0f172a" />
          ))}
        </svg>
      );
    }

    if (key.includes('grape')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <rect x="57" y="14" width="6" height="16" rx="3" fill="#78350f" />
          <path d="M62 22 Q78 12 86 22 Q72 30 62 24 Z" fill="#22c55e" />
          {[[46, 42], [60, 42], [74, 42], [38, 56], [52, 56], [68, 56], [82, 56], [48, 72], [62, 72], [74, 72], [60, 88]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="11" fill="#a855f7" stroke="#7e22ce" strokeWidth="2" />
          ))}
        </svg>
      );
    }

    if (key.includes('orange')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <path d="M60 22 Q76 10 86 20 Q72 30 60 24 Z" fill="#22c55e" />
          <circle cx="60" cy="64" r="38" fill="#f97316" stroke="#c2410c" strokeWidth="2.5" />
          <ellipse cx="44" cy="48" rx="7" ry="12" transform="rotate(-20 44 48)" fill="rgba(255,255,255,0.35)" />
          <circle cx="48" cy="64" r="4" fill="#0f172a" />
          <circle cx="72" cy="64" r="4" fill="#0f172a" />
          <path d="M52 75 Q60 82 68 75" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('pear')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <rect x="58" y="14" width="5" height="14" rx="2" fill="#78350f" />
          <path d="M60 26 C44 26, 42 48, 34 64 C26 82, 38 102, 60 102 C82 102, 94 82, 86 64 C78 48, 76 26, 60 26 Z" fill="#84cc16" stroke="#4d7c0f" strokeWidth="2.5" />
          <circle cx="50" cy="68" r="4" fill="#0f172a" />
          <circle cx="70" cy="68" r="4" fill="#0f172a" />
          <path d="M54 78 Q60 83 66 78" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    // VEGETABLES
    if (key.includes('carrot')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <path d="M54 32 Q42 12 52 10 Q60 20 60 30 Q64 10 74 14 Q68 28 66 32 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <path d="M40 36 C40 28, 80 28, 80 36 L64 102 C62 108, 58 108, 56 102 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2.5" />
          <circle cx="52" cy="54" r="3.5" fill="#0f172a" />
          <circle cx="68" cy="54" r="3.5" fill="#0f172a" />
          <path d="M55 63 Q60 67 65 63" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('tomato')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="66" r="36" fill="#ef4444" stroke="#b91c1c" strokeWidth="2.5" />
          <path d="M42 36 Q60 24 78 36 L66 42 L60 32 L54 42 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <circle cx="48" cy="66" r="4" fill="#0f172a" />
          <circle cx="72" cy="66" r="4" fill="#0f172a" />
          <path d="M52 76 Q60 82 68 76" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('broccoli')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <path d="M48 64 L72 64 L68 102 L52 102 Z" fill="#84cc16" stroke="#4d7c0f" strokeWidth="2.5" />
          <circle cx="42" cy="48" r="18" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <circle cx="78" cy="48" r="18" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <circle cx="60" cy="36" r="22" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
          <circle cx="52" cy="44" r="3.5" fill="#0f172a" />
          <circle cx="68" cy="44" r="3.5" fill="#0f172a" />
          <path d="M55 52 Q60 56 65 52" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('corn')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <ellipse cx="60" cy="56" rx="20" ry="38" fill="#facc15" stroke="#ca8a04" strokeWidth="2.5" />
          <path d="M36 58 Q40 96 60 100 Q48 78 36 58 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <path d="M84 58 Q80 96 60 100 Q72 78 84 58 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <circle cx="53" cy="50" r="3.5" fill="#0f172a" />
          <circle cx="67" cy="50" r="3.5" fill="#0f172a" />
          <path d="M55 59 Q60 63 65 59" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('pumpkin')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <rect x="56" y="20" width="8" height="16" rx="3" fill="#15803d" />
          <ellipse cx="42" cy="68" rx="22" ry="30" fill="#ea580c" stroke="#9a3412" strokeWidth="2" />
          <ellipse cx="78" cy="68" rx="22" ry="30" fill="#ea580c" stroke="#9a3412" strokeWidth="2" />
          <ellipse cx="60" cy="68" rx="22" ry="32" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
          <circle cx="51" cy="64" r="4" fill="#0f172a" />
          <circle cx="69" cy="64" r="4" fill="#0f172a" />
          <path d="M53 75 Q60 80 67 75" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    // ALPHABET OBJECTS & ANIMALS
    if (key.includes('ball')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="60" r="42" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2.5" />
          <path d="M24 42 Q60 66 96 42" fill="none" stroke="#fde047" strokeWidth="10" />
          <path d="M24 78 Q60 54 96 78" fill="none" stroke="#f43f5e" strokeWidth="10" />
          <circle cx="42" cy="36" r="8" fill="rgba(255,255,255,0.45)" />
        </svg>
      );
    }

    if (key.includes('cat')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <polygon points="28,50 36,18 54,38" fill="#fb923c" stroke="#c2410c" strokeWidth="2.5" />
          <polygon points="92,50 84,18 66,38" fill="#fb923c" stroke="#c2410c" strokeWidth="2.5" />
          <circle cx="60" cy="66" r="34" fill="#fdba74" stroke="#c2410c" strokeWidth="2.5" />
          <circle cx="48" cy="60" r="5" fill="#0f172a" />
          <circle cx="72" cy="60" r="5" fill="#0f172a" />
          <circle cx="49.5" cy="58.5" r="1.8" fill="#fff" />
          <circle cx="73.5" cy="58.5" r="1.8" fill="#fff" />
          <polygon points="56,68 64,68 60,74" fill="#fb7185" />
          <path d="M50 78 Q60 85 70 78" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('duck')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <ellipse cx="60" cy="78" rx="34" ry="26" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
          <circle cx="60" cy="46" r="24" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
          <circle cx="50" cy="42" r="4.5" fill="#0f172a" />
          <circle cx="70" cy="42" r="4.5" fill="#0f172a" />
          <ellipse cx="60" cy="52" rx="11" ry="6" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
        </svg>
      );
    }

    if (key.includes('elephant')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <ellipse cx="26" cy="56" rx="18" ry="24" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <ellipse cx="94" cy="56" rx="18" ry="24" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <circle cx="60" cy="58" r="30" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
          <path d="M54 64 Q54 98 70 96 Q76 92 68 86 Q64 88 64 64 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
          <circle cx="48" cy="50" r="4.5" fill="#0f172a" />
          <circle cx="72" cy="50" r="4.5" fill="#0f172a" />
        </svg>
      );
    }

    if (key.includes('fish') || key.includes('dolphin')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <polygon points="28,60 10,40 14,60 10,80" fill="#0284c7" />
          <ellipse cx="64" cy="60" rx="36" ry="24" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" />
          <circle cx="80" cy="54" r="5" fill="#0f172a" />
          <circle cx="81.5" cy="52.5" r="1.8" fill="#fff" />
          <path d="M84 66 Q90 70 94 64" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('hat')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <path d="M34 68 L42 30 Q60 22 78 30 L86 68 Z" fill="#ec4899" stroke="#be185d" strokeWidth="2.5" />
          <rect x="36" y="56" width="48" height="10" fill="#fde047" />
          <ellipse cx="60" cy="70" rx="46" ry="12" fill="#f472b6" stroke="#be185d" strokeWidth="2.5" />
        </svg>
      );
    }

    if (key.includes('lion')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="60" r="40" fill="#d97706" stroke="#92400e" strokeWidth="2.5" />
          <circle cx="60" cy="62" r="28" fill="#fcd34d" />
          <circle cx="50" cy="56" r="4.5" fill="#0f172a" />
          <circle cx="70" cy="56" r="4.5" fill="#0f172a" />
          <polygon points="55,65 65,65 60,71" fill="#78350f" />
          <path d="M52 75 Q60 80 68 75" fill="none" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('moon')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <path d="M74 22 A38 38 0 1 0 96 86 A28 28 0 1 1 74 22 Z" fill="#fde047" stroke="#eab308" strokeWidth="2.5" />
          <circle cx="50" cy="60" r="3.5" fill="#0f172a" />
          <path d="M50 70 Q56 74 62 70" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('sun')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect key={deg} x="57" y="10" width="6" height="16" rx="3" fill="#f59e0b" transform={`rotate(${deg} 60 60)`} />
          ))}
          <circle cx="60" cy="60" r="30" fill="#fde047" stroke="#f59e0b" strokeWidth="3" />
          <circle cx="50" cy="56" r="4" fill="#0f172a" />
          <circle cx="70" cy="56" r="4" fill="#0f172a" />
          <path d="M52 68 Q60 74 68 68" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    }

    if (key.includes('yak')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <path d="M30 40 Q18 22 34 26" fill="none" stroke="#fef3c7" strokeWidth="8" strokeLinecap="round" />
          <path d="M90 40 Q102 22 86 26" fill="none" stroke="#fef3c7" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="60" cy="68" rx="34" ry="30" fill="#78350f" stroke="#451a03" strokeWidth="2.5" />
          <ellipse cx="60" cy="78" rx="18" ry="12" fill="#fed7aa" />
          <circle cx="48" cy="58" r="4.5" fill="#fff" />
          <circle cx="72" cy="58" r="4.5" fill="#fff" />
          <circle cx="48" cy="58" r="2.5" fill="#0f172a" />
          <circle cx="72" cy="58" r="2.5" fill="#0f172a" />
        </svg>
      );
    }

    if (key.includes('owl')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <ellipse cx="60" cy="64" rx="34" ry="36" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
          <circle cx="46" cy="52" r="12" fill="#fff" stroke="#78350f" strokeWidth="2" />
          <circle cx="74" cy="52" r="12" fill="#fff" stroke="#78350f" strokeWidth="2" />
          <circle cx="46" cy="52" r="5" fill="#0f172a" />
          <circle cx="74" cy="52" r="5" fill="#0f172a" />
          <polygon points="55,60 65,60 60,70" fill="#f59e0b" />
        </svg>
      );
    }

    if (key.includes('rainbow') || key.includes('color')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          {['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => (
            <path
              key={c}
              d={`M ${16 + i * 6} 84 A ${44 - i * 6} ${44 - i * 6} 0 0 1 ${104 - i * 6} 84`}
              fill="none"
              stroke={c}
              strokeWidth="6"
              strokeLinecap="round"
            />
          ))}
        </svg>
      );
    }

    if (key.includes('triangle')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <polygon points="60,16 104,98 16,98" fill="#ec4899" stroke="#be185d" strokeWidth="3" />
        </svg>
      );
    }

    if (key.includes('square') || key.includes('cube')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <rect x="22" y="22" width="76" height="76" rx="14" fill="#10b981" stroke="#047857" strokeWidth="3" />
        </svg>
      );
    }

    if (key.includes('circle') || key.includes('sphere')) {
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="60" r="40" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="3" />
        </svg>
      );
    }

    // Default colourful Star / Picture badge
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <polygon
          points="60,14 73,43 105,47 81,69 87,101 60,85 33,101 39,69 15,47 47,43"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="3"
        />
        <circle cx="51" cy="58" r="4" fill="#0f172a" />
        <circle cx="69" cy="58" r="4" fill="#0f172a" />
        <path d="M53 68 Q60 73 67 68" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  };

  return (
    <motion.div
      animate={animate ? { y: [0, -7, 0], rotate: [-2, 2, -2] } : undefined}
      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center drop-shadow-lg select-none ${className}`}
    >
      {renderSvg()}
    </motion.div>
  );
};
