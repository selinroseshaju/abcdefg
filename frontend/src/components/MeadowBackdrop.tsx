import React from 'react';
import { motion } from 'framer-motion';
import { Pic } from './Pic';

export const MeadowBackdrop: React.FC<{ softOverlay?: boolean }> = ({ softOverlay = false }) => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-sky-400 pointer-events-none">
      <motion.img
        src="/assets/scenes/hero-meadow.jpg"
        alt="Learn with ISA Meadow Theme"
        initial={{ scale: 1.08, x: '-1.5%' }}
        animate={{
          scale: [1.08, 1.13, 1.08],
          x: ['-1.8%', '1.8%', '-1.8%'],
          y: ['-0.8%', '0.8%', '-0.8%'],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="w-full h-full object-cover object-[50%_38%]"
      />

      {/* Continuous Drifting Sky Clouds */}
      <motion.div
        animate={{ x: ['-6%', '8%', '-6%'] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-0 inset-x-0 h-56 opacity-65"
      >
        <svg viewBox="0 0 1440 240" className="w-full h-full" preserveAspectRatio="none">
          <g fill="rgba(255,255,255,0.55)">
            <circle cx="180" cy="110" r="65" />
            <circle cx="240" cy="95" r="82" />
            <circle cx="315" cy="115" r="58" />
            <circle cx="1090" cy="95" r="70" />
            <circle cx="1165" cy="80" r="90" />
            <circle cx="1245" cy="108" r="62" />
          </g>
        </svg>
      </motion.div>

      {/* Warm Sunbeam Sweep */}
      <motion.div
        animate={{ opacity: [0.18, 0.34, 0.18] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-100/20 to-white/25"
      />

      {['butterfly', 'balloon', 'bee', 'bird', 'rainbow', 'star'].map((n, i) => (
        <div key={n} className="pookie-fly" style={{ top: `${8 + i * 14}%`, animationDuration: `${18 + i * 4}s`, animationDelay: `-${i * 6}s` }}>
          <Pic name={n} size={56 + (i % 3) * 16} />
        </div>
      ))}
      {['A', '1', 'B', '2', 'C', '3'].map((t, i) => (
        <span key={t} className="pookie-rise" style={{ left: `${6 + i * 17}%`, animationDuration: `${14 + (i % 3) * 5}s`, animationDelay: `-${i * 3}s`, color: ['#f43f5e', '#8b5cf6', '#f59e0b'][i % 3] }}>{t}</span>
      ))}

      {softOverlay && <div className="absolute inset-0 bg-sky-900/12 backdrop-blur-[1.5px]" />}
    </div>
  );
};
