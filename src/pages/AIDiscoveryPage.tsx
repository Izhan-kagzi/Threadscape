import React, { useMemo, useState } from 'react';
import { AIChatInterface } from '../components/AIChatInterface';
import { ImageMasonryGrid } from '../components/ImageMasonryGrid';
import { usePixora } from '../context/PixoraContext';
import { QUICK_AI_PROMPTS } from '../data/collections';
import { getPersonalizedRecommendations, getTasteSummary } from '../utils/aiEngine';

export const AIDiscoveryPage: React.FC = () => {
  const { allImages, wishlistIds, recentlyViewedIds, settings, sendAIPrompt, aiMessages } = usePixora();
  const [selectedIds, setSelectedIds] = useState<string[] | null>(null);

  const taste = useMemo(() => getTasteSummary(allImages, wishlistIds), [allImages, wishlistIds]);

  const latestRecommendedIds = useMemo(() => {
    if (selectedIds) return selectedIds;
    const latestAssistant = [...aiMessages]
      .reverse()
      .find((m) => m.role === 'assistant' && m.recommendedIds && m.recommendedIds.length > 0);
    return latestAssistant?.recommendedIds ?? null;
  }, [selectedIds, aiMessages]);

  const displayedImages = useMemo(() => {
    if (latestRecommendedIds && latestRecommendedIds.length > 0) {
      return latestRecommendedIds
        .map((id) => allImages.find((img) => img.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item));
    }
    return getPersonalizedRecommendations(
      allImages,
      wishlistIds,
      recentlyViewedIds,
      settings.favoriteCategories,
      12
    );
  }, [latestRecommendedIds, allImages, wishlistIds, recentlyViewedIds, settings.favoriteCategories]);

  const handleQuickPrompt = (prompt: string) => {
    const reply = sendAIPrompt(prompt);
    if (reply.recommendedIds) {
      setSelectedIds(reply.recommendedIds);
    }
  };

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-10">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-medium text-[#1E40AF]">
            Threadscape AI Discovery
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-neutral-950 leading-tight">
            Describe your style, and let Threadscape find your inspiration.
          </h1>
          <p className="text-sm sm:text-[15px] text-neutral-600 dark:text-neutral-400">
            Ask in plain language for moods, rooms, color palettes, photography styles, or layout references. Refine results conversationally right inside the browser.
          </p>
        </div>

        {/* Taste profile summary derived from saved wishlist */}
        <div className="rounded-2xl bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 px-5 py-4 min-w-[260px] space-y-1.5">
          <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            Your saved taste profile
          </div>
          <div className="text-xs text-neutral-600 dark:text-neutral-400">
            {taste.topCategories.length > 0
              ? taste.topCategories.join(' · ')
              : 'Save a few images to build your profile'}
          </div>
          {taste.topColors.length > 0 && (
            <div className="text-xs text-neutral-500 dark:text-neutral-500">
              Preferred tones: {taste.topColors.join(', ')}
              {taste.topStyles.length > 0 ? ` · ${taste.topStyles.join(', ')}` : ''}
            </div>
          )}
        </div>
      </section>

      {/* Quick prompt suggestions */}
      <section className="flex flex-wrap gap-2">
        {QUICK_AI_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handleQuickPrompt(prompt)}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 hover:border-[#1E40AF] dark:hover:border-blue-400 hover:text-[#1E40AF] dark:hover:text-blue-400 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </section>

      {/* Main split studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Chat studio */}
        <div className="lg:col-span-5 xl:col-span-4 rounded-3xl bg-white dark:bg-[#111113] border border-neutral-200 dark:border-neutral-800 overflow-hidden h-[580px] lg:sticky lg:top-24 shadow-sm">
          <AIChatInterface onSelectRecommendations={(ids) => setSelectedIds(ids)} />
        </div>

        {/* Right: Recommended masonry results */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
            <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
              {latestRecommendedIds ? 'Curated recommendations' : 'Personalized picks for you'}
            </h2>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {displayedImages.length} references
            </span>
          </div>

          <ImageMasonryGrid items={displayedImages} initialLimit={24} />
        </div>
      </div>
    </main>
  );
};
