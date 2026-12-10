import React from 'react';
import { motion } from 'motion/react';
import { CuteCameraIllustration } from './Doodles';

export default function LoadingOverlay({ label = 'Menyiapkan photostrip lucumu...' }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFF8F3]/90 dark:bg-[#231B22]/90 backdrop-blur-sm">
      <motion.div
        animate={{ y: [0, -12, 0], rotate: [-3, 3, -3] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <CuteCameraIllustration className="w-28 h-28" />
      </motion.div>
      <p className="mt-3 font-display text-lg font-bold text-[#493D48] dark:text-[#FFF8F3]">
        {label}
      </p>
      <div className="mt-3 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
            className="h-2.5 w-2.5 rounded-full bg-[#EEA6BA]"
          />
        ))}
      </div>
    </div>
  );
}
