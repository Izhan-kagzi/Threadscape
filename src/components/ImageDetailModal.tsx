import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  ExternalLink,
  FolderPlus,
  Plus,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { usePixora } from '../context/PixoraContext';
import { getImageAIInsights, getRelatedImages } from '../utils/aiEngine';
import { MediaFrame } from './MediaFrame';
import { WishlistButton } from './WishlistButton';

export const ImageDetailModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    activeModalImage,
    closeModalImage,
    allImages,
    collections,
    toggleImageInCollection,
    createCollection,
    shareImage,
    openModalImage,
    askAIAboutImage,
  } = usePixora();

  const [showColPicker, setShowColPicker] = useState(false);
  const [newColName, setNewColName] = useState('');

  useEffect(() => {
    if (!activeModalImage) return;
    setShowColPicker(false);
    setNewColName('');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModalImage();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeModalImage, closeModalImage]);

  const related = useMemo(() => {
    if (!activeModalImage) return [];
    return getRelatedImages(activeModalImage, allImages, 6);
  }, [activeModalImage, allImages]);

  const aiInsights = useMemo(() => {
    if (!activeModalImage) return null;
    return getImageAIInsights(activeModalImage);
  }, [activeModalImage]);

  const handleQuickCreateCol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim() || !activeModalImage) return;
    createCollection(newColName, '', activeModalImage.id);
    setNewColName('');
  };

  return (
    <AnimatePresence>
      {activeModalImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={activeModalImage.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeModalImage}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 shadow-2xl"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={closeModalImage}
              aria-label="Close detail view"
              className="sticky top-4 float-right mr-4 mt-4 z-20 w-9 h-9 rounded-full bg-white/95 dark:bg-neutral-900/95 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 inline-flex items-center justify-center shadow-sm transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 clear-both lg:clear-none">
              {/* Large visual preview */}
              <div className="lg:col-span-7 bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center p-4 sm:p-6 lg:p-8 lg:rounded-tl-3xl">
                <div className="w-full max-w-xl rounded-2xl overflow-hidden shadow-md">
                  <MediaFrame item={activeModalImage} priority />
                </div>
              </div>

              {/* Detail panel */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    {activeModalImage.category} · {activeModalImage.style} · {activeModalImage.orientation}
                  </div>

                  <div className="space-y-2.5">
                    <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-neutral-950 dark:text-white leading-tight">
                      {activeModalImage.title}
                    </h2>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {activeModalImage.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <WishlistButton imageId={activeModalImage.id} variant="solid" />
                    <button
                      type="button"
                      onClick={() => setShowColPicker((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <FolderPlus className="w-3.5 h-3.5" />
                      <span>Collect</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => shareImage(activeModalImage)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                  </div>

                  {/* Inline collection picker */}
                  {showColPicker && (
                    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/70 p-3 space-y-2">
                      <div className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                        Add to collection
                      </div>
                      <div className="max-h-36 overflow-y-auto space-y-1">
                        {collections.map((col) => {
                          const exists = col.imageIds.includes(activeModalImage.id);
                          return (
                            <button
                              key={col.id}
                              type="button"
                              onClick={() => toggleImageInCollection(col.id, activeModalImage.id)}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-neutral-800 dark:text-neutral-200 hover:bg-white dark:hover:bg-neutral-800 transition-colors"
                            >
                              <span className="truncate">{col.name}</span>
                              {exists && (
                                <Check className="w-3.5 h-3.5 text-[#1E40AF] dark:text-blue-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <form onSubmit={handleQuickCreateCol} className="flex items-center gap-1.5 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                        <input
                          type="text"
                          value={newColName}
                          onChange={(e) => setNewColName(e.target.value)}
                          placeholder="New board name..."
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:border-[#1E40AF]"
                        />
                        <button
                          type="submit"
                          aria-label="Create collection"
                          className="p-1.5 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Metadata table */}
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 pt-4 border-t border-neutral-200/80 dark:border-neutral-800 text-xs">
                    <div>
                      <dt className="text-neutral-500 dark:text-neutral-400">Creator</dt>
                      <dd className="font-medium text-neutral-900 dark:text-neutral-100 mt-0.5">
                        {activeModalImage.creator}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-neutral-500">Source</dt>
                      <dd className="font-medium text-neutral-900 mt-0.5">
                        {activeModalImage.source}
                        {activeModalImage.provider && activeModalImage.provider !== activeModalImage.source
                          ? ` · ${activeModalImage.provider}`
                          : ''}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-neutral-500 dark:text-neutral-400">Dominant tone</dt>
                      <dd className="font-medium text-neutral-900 dark:text-neutral-100 mt-0.5">
                        {activeModalImage.color}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-neutral-500 dark:text-neutral-400">Popularity</dt>
                      <dd className="font-mono font-medium text-neutral-900 dark:text-neutral-100 tabular-nums mt-0.5">
                        {activeModalImage.popularity} / 100
                      </dd>
                    </div>
                    {activeModalImage.exif && (
                      <div className="col-span-2">
                        <dt className="text-neutral-500 dark:text-neutral-400">Camera &amp; specs</dt>
                        <dd className="font-mono text-neutral-800 dark:text-neutral-200 mt-0.5">
                          {activeModalImage.exif}
                          {activeModalImage.dimensions ? ` · ${activeModalImage.dimensions}` : ''}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Palette strip */}
                  <div className="space-y-1.5">
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">Palette</span>
                    <div className="flex items-center gap-2">
                      {activeModalImage.palette.map((hex, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <span
                            className="w-6 h-6 rounded-lg border border-black/10 dark:border-white/10"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Per-image Threadscape AI Insights */}
                  {aiInsights && (
                    <div className="rounded-2xl bg-[#F4F6FB] border border-blue-100 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF]">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Threadscape AI Notes</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => askAIAboutImage(activeModalImage)}
                          className="text-xs font-semibold text-[#1E40AF] hover:underline"
                        >
                          Ask AI →
                        </button>
                      </div>
                      <div className="space-y-1.5 text-xs text-neutral-700 leading-relaxed">
                        <p><span className="font-semibold text-neutral-900">Mood:</span> {aiInsights.mood}</p>
                        <p><span className="font-semibold text-neutral-900">Palette:</span> {aiInsights.harmony}</p>
                        <p><span className="font-semibold text-neutral-900">Best fit:</span> {aiInsights.pairing}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {aiInsights.suggestedPrompts.slice(0, 3).map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => askAIAboutImage(activeModalImage, prompt)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white border border-blue-100 text-neutral-800 hover:border-[#1E40AF] hover:text-[#1E40AF] transition-colors"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Clickable related tags (plain clean buttons, not heavy pills) */}
                  <div className="space-y-1.5">
                    <span className="text-xs text-neutral-500">Related keywords</span>
                    <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                      {activeModalImage.tags.slice(0, 8).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            closeModalImage();
                            navigate(`/search?q=${encodeURIComponent(tag)}`);
                          }}
                          className="text-xs text-neutral-700 dark:text-neutral-300 hover:text-[#1E40AF] dark:hover:text-blue-400 underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 transition-colors"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Open full page link */}
                <div className="pt-4 border-t border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const id = activeModalImage.id;
                      closeModalImage();
                      navigate(`/image/${id}`);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF] dark:text-blue-400 hover:underline"
                  >
                    <span>Open full detail page</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  {activeModalImage.externalUrl && (
                    <a
                      href={activeModalImage.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-950 underline underline-offset-2"
                    >
                      <span>Original source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Related images section */}
            {related.length > 0 && (
              <div className="p-6 sm:p-8 border-t border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-950/40 rounded-b-3xl">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
                  Visually similar inspiration
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {related.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openModalImage(item)}
                      className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] rounded-xl"
                    >
                      <div className="rounded-xl overflow-hidden bg-neutral-200 dark:bg-neutral-800">
                        <MediaFrame item={item} className="!aspect-[3/4]" />
                      </div>
                      <p className="mt-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 truncate">
                        {item.title}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
