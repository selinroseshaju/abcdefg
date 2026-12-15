import React from 'react';
import { motion } from 'framer-motion';

export const MagicalEffectsLayer: React.FC<{ variant?: 'meadow' | 'world' }> = ({ variant = 'world' }) => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
      {/* Fluttering Cartoon Butterflies */}
      {[
        { top: '18%', delay: 0, dur: 14, color: '#f472b6' },
        { top: '34%', delay: 4, dur: 17, color: '#fbbf24' },
      ].map((b, idx) => (
        <motion.div
          key={idx}
          initial={{ x: '-8vw', y: 0 }}
          animate={{ x: '108vw', y: [0, -28, 12, -20, 0] }}
          transition={{ duration: b.dur, repeat: Infinity, delay: b.delay, ease: 'linear' }}
          style={{ top: b.top }}
          className="absolute"
        >
          <motion.svg
            viewBox="0 0 48 40"
            className="w-8 h-7 drop-shadow"
            animate={{ scaleY: [1, 0.55, 1] }}
            transition={{ duration: 0.35, repeat: Infinity }}
          >
            <ellipse cx="15" cy="15" rx="11" ry="9" fill={b.color} opacity="0.88" />
            <ellipse cx="33" cy="15" rx="11" ry="9" fill={b.color} opacity="0.88" />
            <ellipse cx="17" cy="27" rx="8" ry="7" fill="#38bdf8" opacity="0.82" />
            <ellipse cx="31" cy="27" rx="8" ry="7" fill="#38bdf8" opacity="0.82" />
            <rect x="22" y="10" width="4" height="20" rx="2" fill="#1e293b" />
          </motion.svg>
        </motion.div>
      ))}

      {/* Floating Stars & Sparkles (subtle on Meadow, richer inside Worlds) */}
      {Array.from({ length: variant === 'world' ? 8 : 4 }).map((_, i) => (
        <motion.div
          key={i}
          animate={{ y: [0, -14, 0], opacity: [0.4, 0.95, 0.4], scale: [0.85, 1.15, 0.85] }}
          transition={{ duration: 3.2 + (i % 3), repeat: Infinity, delay: i * 0.55 }}
          style={{
            top: `${14 + ((i * 17) % 68)}%`,
            left: `${8 + ((i * 23) % 86)}%`,
          }}
          className="absolute"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-amber-200 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]">
            <polygon
              points="12,2 14.8,8.5 22,9.2 16.5,14 18.2,21 12,17.3 5.8,21 7.5,14 2,9.2 9.2,8.5"
              fill="currentColor"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
};
