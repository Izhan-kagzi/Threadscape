import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { CollectionCard } from '../components/CollectionCard';
import { usePixora } from '../context/PixoraContext';

export const CollectionsPage: React.FC = () => {
  const { collections, createCollection } = usePixora();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createCollection(name, description);
    setName('');
    setDescription('');
    setModalOpen(false);
  };

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-neutral-950 dark:text-white">
            Collections
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Organize visual direction into focused boards saved automatically to your browser.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#1E40AF] dark:bg-blue-500 text-white hover:bg-[#1D358A] dark:hover:bg-blue-400 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New collection</span>
        </button>
      </section>

      {collections.length === 0 ? (
        <div className="py-20 text-center space-y-4">
          <h2 className="font-display text-2xl font-medium text-neutral-950 dark:text-white">
            No collections yet
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Create your first board to group inspiration by project, room, or aesthetic.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-neutral-950 dark:bg-white text-white dark:text-neutral-950"
          >
            Create collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {collections.map((col) => (
            <CollectionCard key={col.id} collection={col} />
          ))}
        </div>
      )}

      {/* Create collection modal */}
      <AnimatePresence>
        {modalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Create new collection"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            />
            <motion.form
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onSubmit={handleCreate}
              className="relative z-10 w-full max-w-md rounded-3xl bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 shadow-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-medium text-neutral-950 dark:text-white">
                  New collection
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="col-name" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Collection name *
                  </label>
                  <input
                    id="col-name"
                    type="text"
                    required
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kyoto Trip, Minimal Desk..."
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>
                <div>
                  <label htmlFor="col-desc" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Description
                  </label>
                  <textarea
                    id="col-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What mood or theme does this board collect?"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-[#1E40AF] resize-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#1E40AF] dark:bg-blue-500 text-white hover:bg-[#1D358A] dark:hover:bg-blue-400 transition-colors"
                >
                  Create
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
};
