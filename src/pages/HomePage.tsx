import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Link2, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryChips } from '../components/CategoryChips';
import { FilterPanel } from '../components/FilterPanel';
import { ImageMasonryGrid } from '../components/ImageMasonryGrid';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { MediaFrame } from '../components/MediaFrame';
import { ProviderFilterBar } from '../components/ProviderFilterBar';
import { usePixora } from '../context/PixoraContext';
import { FilterState, ImageCategory } from '../types';

const DEFAULT_FILTERS: FilterState = {
  category: 'All',
  orientation: 'All',
  color: 'All',
  style: 'All',
  sortBy: 'Recommended',
};

export const HomePage: React.FC = () => {
  const {
    allImages,
    settings,
    setImporterOpen,
    setAIAssistantOpen,
    openModalImage,
    activeProvider,
    setActiveProvider,
    isAggregating,
    providerNotice,
    providerStatus,
    discoverForView,
    loadMoreFromProviders,
  } = usePixora();
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [isFeedLoading, setIsFeedLoading] = useState(true);

  useEffect(() => {
    setIsFeedLoading(true);
    const timer = window.setTimeout(() => setIsFeedLoading(false), 240);
    return () => window.clearTimeout(timer);
  }, [filters.category, filters.color, filters.orientation, filters.style, filters.sortBy, activeProvider]);

  useEffect(() => {
    const categoryParam = filters.category as ImageCategory | 'All';
    void discoverForView(categoryParam, undefined, activeProvider);
  }, [filters.category, activeProvider, discoverForView]);

  const handleLoadMore = useCallback(async () => {
    const categoryParam = filters.category as ImageCategory | 'All';
    await loadMoreFromProviders(categoryParam);
  }, [filters.category, loadMoreFromProviders]);

  const activeFilterCount = [
    filters.orientation !== 'All',
    filters.color !== 'All',
    filters.style !== 'All',
  ].filter(Boolean).length;

  const filteredImages = useMemo(() => {
    const matchesBase = (item: (typeof allImages)[number]) => {
      if (filters.category !== 'All' && item.category !== filters.category) return false;
      if (filters.orientation !== 'All' && item.orientation !== filters.orientation) return false;
      if (filters.color !== 'All' && item.color !== filters.color) return false;
      if (filters.style !== 'All' && item.style !== filters.style) return false;
      return true;
    };

    let list = allImages.filter((item) => {
      if (!matchesBase(item)) return false;
      if (activeProvider === 'All') return true;
      const itemProvider = item.provider ?? 'Curated';
      if (activeProvider === 'Wikimedia') return itemProvider === 'Wikimedia';
      if (activeProvider === 'Curated') return itemProvider === 'Curated';
      return itemProvider === activeProvider;
    });

    if (
      list.length === 0 &&
      (activeProvider === 'Unsplash' || activeProvider === 'Pexels' || activeProvider === 'Pixabay') &&
      !isAggregating
    ) {
      list = allImages.filter(
        (item) => (item.provider ?? 'Curated') === 'Curated' && matchesBase(item)
      );
    }

    if (filters.sortBy === 'Most Popular') {
      list = [...list].sort((a, b) => b.popularity - a.popularity);
    } else if (filters.sortBy === 'Recently Added') {
      list = [...list].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    } else if (filters.sortBy === 'Trending') {
      list = [...list].sort(
        (a, b) => (b.trending ? 10 : 0) + b.popularity - ((a.trending ? 10 : 0) + a.popularity)
      );
    } else {
      const favSet = new Set(settings.favoriteCategories);
      list = [...list].sort((a, b) => {
        const aScore =
          (a.provider === 'Curated' && a.image ? 26 : 0) +
          (a.provider === 'Unsplash' ? 18 : 0) +
          (a.image ? 14 : 0) +
          (a.isImported ? 20 : 0) +
          (a.provider === 'Wikimedia' ? 6 : 0) +
          (favSet.has(a.category) ? 4 : 0) +
          a.popularity * 0.1;
        const bScore =
          (b.provider === 'Curated' && b.image ? 26 : 0) +
          (b.provider === 'Unsplash' ? 18 : 0) +
          (b.image ? 14 : 0) +
          (b.isImported ? 20 : 0) +
          (b.provider === 'Wikimedia' ? 6 : 0) +
          (favSet.has(b.category) ? 4 : 0) +
          b.popularity * 0.1;
        return bScore - aScore;
      });
    }

    return list;
  }, [allImages, activeProvider, filters, settings.favoriteCategories, isAggregating]);

  // Showcase the flagship menswear lookbook highlights in the compact bento hero
  const heroTiles = useMemo(() => {
    const featured = allImages.filter((i) => i.provider === 'Curated' && i.image);
    const pool = featured.length >= 3 ? featured : allImages.filter((i) => i.image);
    return pool.slice(0, 3);
  }, [allImages]);

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16">
      {/* Modern editorial split hero with live 3-tile showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pb-8 border-b border-zinc-200/80">
        <div className="lg:col-span-6 flex flex-col justify-between gap-6 py-1">
          <div className="space-y-3.5 max-w-xl">
            <div className="text-xs font-medium text-zinc-500">
              Men&rsquo;s lookbook · 12 ethnic &amp; tailored categories · Unsplash live
            </div>
            <h1 className="font-display text-[clamp(2.25rem,3.8vw,3.4rem)] font-medium text-zinc-950 leading-[1.06] tracking-tight">
              Curate the look before you wear it
            </h1>
            <p className="text-[15px] text-zinc-600 leading-relaxed max-w-lg">
              Strictly men&rsquo;s attire across kurta pajama, pathani, shawl, jodhpuri, open jodhpuri, sherwani, blazer, double breasted blazer, stitched pant shirt, handwork, shacket, and indo-western.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAIAssistantOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#1E40AF] text-white hover:bg-[#1D358A] transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask Threadscape AI</span>
            </button>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore edits</span>
              <ArrowUpRight className="w-4 h-4 text-zinc-500" />
            </Link>
            <button
              type="button"
              onClick={() => setImporterOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              <Link2 className="w-4 h-4" />
              <span>Pin link</span>
            </button>
          </div>
        </div>

        {/* Interactive 3-tile visual collage */}
        {heroTiles.length >= 3 && (
          <div className="lg:col-span-6 grid grid-cols-12 gap-3 h-[210px] sm:h-[250px] lg:h-[260px]">
            <button
              type="button"
              onClick={() => openModalImage(heroTiles[0])}
              aria-label={`Inspect ${heroTiles[0].title}`}
              className="col-span-6 group relative rounded-[18px] overflow-hidden bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
            >
              <MediaFrame
                item={heroTiles[0]}
                className="!aspect-auto h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-3 left-3.5 right-3.5 text-left text-white">
                <div className="text-[11px] text-white/80 truncate">{heroTiles[0].category}</div>
                <div className="text-xs font-semibold truncate">{heroTiles[0].title}</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => openModalImage(heroTiles[1])}
              aria-label={`Inspect ${heroTiles[1].title}`}
              className="col-span-3 group relative rounded-[18px] overflow-hidden bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
            >
              <MediaFrame
                item={heroTiles[1]}
                className="!aspect-auto h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>

            <button
              type="button"
              onClick={() => openModalImage(heroTiles[2])}
              aria-label={`Inspect ${heroTiles[2].title}`}
              className="col-span-3 group relative rounded-[18px] overflow-hidden bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
            >
              <MediaFrame
                item={heroTiles[2]}
                className="!aspect-auto h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </div>
        )}
      </section>

      {/* Modern underline category rail + filter button */}
      <section className="flex items-end justify-between gap-4 border-b border-zinc-200/80 mb-5">
        <div className="min-w-0 flex-1">
          <CategoryChips
            selected={filters.category}
            onSelect={(category) => setFilters((prev) => ({ ...prev, category }))}
          />
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((prev) => !prev)}
          aria-expanded={showFilters}
          className={`mb-2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 border transition-colors ${
            showFilters || activeFilterCount > 0
              ? 'border-zinc-950 bg-zinc-950 text-white'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
        </button>
      </section>

      {/* Segmented source switcher */}
      <section className="mb-5">
        <ProviderFilterBar
          selected={activeProvider}
          onSelect={setActiveProvider}
          isLoading={isAggregating}
          notice={providerNotice}
          providerStatus={providerStatus}
        />
      </section>

      {/* Collapsible FilterPanel */}
      <AnimatePresence initial={false}>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6"
          >
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              resultCount={filteredImages.length}
              onClose={() => setShowFilters(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean unboxed feed metadata */}
      <div className="flex items-center justify-between text-xs text-zinc-500 mb-5">
        <span className="tabular-nums">
          {filteredImages.length} {filteredImages.length === 1 ? 'reference' : 'references'}
          {filters.category !== 'All' ? ` · ${filters.category}` : ''}
          {activeProvider !== 'All' ? ` · ${activeProvider}` : ''}
        </span>
        <span>{filters.sortBy}</span>
      </div>

      {/* Pinterest-style masonry feed with skeleton screen transition & infinite scroll */}
      {isFeedLoading ? (
        <LoadingSkeleton count={15} />
      ) : (
        <ImageMasonryGrid
          items={filteredImages}
          initialLimit={24}
          pageSize={18}
          onLoadMore={handleLoadMore}
          isLoadingMore={isAggregating}
          emptyState={
            <div className="max-w-md mx-auto space-y-3 py-8">
              <h2 className="text-lg font-semibold text-zinc-900">
                No references match those filters
              </h2>
              <p className="text-sm text-zinc-500">
                Reset your active criteria to explore the full curated archive and live discoveries.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilters(DEFAULT_FILTERS);
                  setActiveProvider('All');
                }}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-zinc-950 text-white"
              >
                Reset filters
              </button>
            </div>
          }
        />
      )}
    </main>
  );
};
