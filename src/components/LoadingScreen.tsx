import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface LoadingScreenProps {
  onComplete?: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const t1 = window.setTimeout(() => setProgress(54), 180);
    const t2 = window.setTimeout(() => setProgress(86), 460);
    const t3 = window.setTimeout(() => setProgress(100), 700);
    const t4 = window.setTimeout(() => {
      setVisible(false);
      document.body.style.overflow = prevOverflow;
      onComplete?.();
    }, 980);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading Threadscape"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#FAFAF9] px-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center gap-5 max-w-xs w-full"
          >
            <div className="space-y-1.5">
              <div className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-neutral-950">
                Threadscape
              </div>
              <p className="text-xs text-neutral-500 tracking-wide">
                Curated visual discovery
              </p>
            </div>

            <div className="w-44 h-[2px] bg-neutral-200 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#1E40AF] rounded-full"
                initial={{ width: '10%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
