import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ExternalLink, Sparkles, X } from 'lucide-react';
import { usePixora } from '../context/PixoraContext';
import { AIChatInterface } from './AIChatInterface';

export const AIAssistant: React.FC = () => {
  const { isAIAssistantOpen, setAIAssistantOpen } = usePixora();

  return (
    <>
      {/* Floating trigger button */}
      <button
        type="button"
        onClick={() => setAIAssistantOpen(!isAIAssistantOpen)}
        aria-label="Open Threadscape AI assistant"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-neutral-950 text-white shadow-xl hover:scale-[1.03] active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
      >
        <Sparkles className="w-4 h-4" />
        <span className="text-sm font-semibold whitespace-nowrap">Threadscape AI</span>
      </button>

      {/* Slide-over drawer */}
      <AnimatePresence>
        {isAIAssistantOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setAIAssistantOpen(false)}
              className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[1px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Threadscape AI assistant drawer"
              className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] max-w-full bg-white border-l border-neutral-200 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-200 bg-neutral-50/70">
                <Link
                  to="/ai-discovery"
                  onClick={() => setAIAssistantOpen(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E40AF] hover:underline"
                >
                  <span>Open full AI Discovery Studio</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => setAIAssistantOpen(false)}
                  aria-label="Close Threadscape AI"
                  className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0">
                <AIChatInterface compact />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
