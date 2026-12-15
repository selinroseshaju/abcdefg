import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const FlyingCoinsBurst: React.FC<{ burstKey: number; amount?: number }> = ({ burstKey, amount = 10 }) => {
  if (burstKey === 0) return null;

  return (
    <AnimatePresence>
      <div key={burstKey} className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            initial={{ x: '50vw', y: '55vh', scale: 0.6, opacity: 1 }}
            animate={{ x: '84vw', y: '3vh', scale: 1.1, opacity: 0 }}
            transition={{ duration: 0.75, delay: i * 0.06, ease: 'easeOut' }}
            className="absolute w-9 h-9 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 border-2 border-white shadow-lg flex items-center justify-center font-hero text-xs text-amber-950"
          >
            +{amount}
          </motion.div>
        ))}
      </div>
    </AnimatePresence>
  );
};
