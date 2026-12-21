import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CollectionCard } from '../components/CollectionCard';
import { ImageCard } from '../components/ImageCard';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { MediaFrame } from '../components/MediaFrame';
import { usePixora } from '../context/PixoraContext';
import { FILTER_CATEGORIES } from '../data/collections';
import { getPersonalizedRecommendations } from '../utils/aiEngine';

export const ExplorePage: React.FC = () => {
  const {
    allImages,
    collections,
    wishlistIds,
    recentlyViewedIds,
    settings,
    openModalImage,
    setAIAssistantOpen,
  } = usePixora();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 300);
    return () => window.clearTimeout(timer);
  }, []);

  const heroSpotlight = allImages.find((i) => i.id === '1') ?? allImages[0];

  const trending = useMemo(
    () => allImages.filter((i) => i.trending).slice(0, 6),
    [allImages]
  );

  const mostSaved = useMemo(
    () => [...allImages].sort((a, b) => b.popularity - a.popularity).slice(0, 8),
    [allImages]
  );

  const editorsPicks = useMemo(
    () => allImages.filter((i) => i.editorPick).slice(0, 6),
    [allImages]
  );

  const recentlyAdded = useMemo(
    () => [...allImages].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 6),
    [allImages]
  );

  const recommended = useMemo(
    () =>
      getPersonalizedRecommendations(
        allImages,
        wishlistIds,
        recentlyViewedIds,
        settings.favoriteCategories,
        8
      ),
    [allImages, wishlistIds, recentlyViewedIds, settings.favoriteCategories]
  );

  const categoryCards = useMemo(
    () =>
      FILTER_CATEGORIES.map((cat) => {
        const sample = allImages.find((img) => img.category === cat);
        const count = allImages.filter((img) => img.category === cat).length;
        return { category: cat, sample, count };
      }),
    [allImages]
  );

  if (isLoading) {
    return (
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 space-y-4 py-4">
            <div className="h-3.5 w-44 rounded skeleton-shimmer" />
            <div className="h-12 w-full rounded-xl skeleton-shimmer" />
            <div className="h-12 w-4/5 rounded-xl skeleton-shimmer" />
            <div className="h-4 w-3/4 rounded skeleton-shimmer" />
          </div>
          <div className="lg:col-span-7 h-[320px] rounded-3xl skeleton-shimmer" />
        </div>
        <LoadingSkeleton count={10} />
      </main>
    );
  }

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-16">
      {/* Split-screen editorial hero */}
      {heroSpotlight && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between gap-8 py-2">
            <div className="space-y-4">
              <div className="text-xs font-medium text-neutral-500">
                Curated men&rsquo;s edition · Sherwani, Jodhpuri &amp; Tailoring
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-neutral-950 leading-[1.08]">
                Explore what defines today&rsquo;s menswear mood
              </h1>
              <p className="text-base text-neutral-600 leading-relaxed max-w-md">
                Strictly men&rsquo;s inspiration across kurta pajama, pathani, shawl, jodhpuri, open jodhpuri, sherwani, blazer, double breasted blazer, stitched pant shirt, handwork, shacket, and indo-western.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openModalImage(heroSpotlight)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 hover:opacity-90 transition-opacity"
              >
                <span>View featured study</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setAIAssistantOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#1E40AF] dark:text-blue-400" />
                <span>Curate with AI</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openModalImage(heroSpotlight)}
            className="lg:col-span-7 group rounded-3xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 min-h-[300px] lg:h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
          >
            <MediaFrame item={heroSpotlight} className="!aspect-[16/10] lg:!aspect-auto lg:h-full" priority />
          </button>
        </section>
      )}

      {/* Compact metric strip below split */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-y border-zinc-200/80 text-sm">
        <div>
          <div className="font-mono text-2xl font-medium text-zinc-950 tabular-nums">
            {allImages.length}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Live &amp; curated references</div>
        </div>
        <div>
          <div className="font-mono text-2xl font-medium text-zinc-950 tabular-nums">
            {FILTER_CATEGORIES.length}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Menswear categories</div>
        </div>
        <div>
          <div className="font-mono text-2xl font-medium text-zinc-950 tabular-nums">
            {collections.length}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Curated collections</div>
        </div>
        <div>
          <div className="font-mono text-2xl font-medium text-zinc-950 tabular-nums">
            {wishlistIds.length}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">Saved to wishlist</div>
        </div>
      </section>

      {/* Subtle editorial marquee divider */}
      <div className="overflow-hidden border-y border-zinc-200/60 py-3 -my-6" aria-hidden="true">
        <div className="marquee-track text-xs font-medium tracking-wide text-zinc-500">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8 whitespace-nowrap">
              {FILTER_CATEGORIES.map((cat) => (
                <span key={`${dup}-${cat}`} className="inline-flex items-center gap-8">
                  <span>{cat}</span>
                  <span className="text-zinc-300">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Popular Categories */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-neutral-950 dark:text-white">
            Popular categories
          </h2>
          <Link to="/search" className="text-xs font-semibold text-[#1E40AF] dark:text-blue-400 hover:underline whitespace-nowrap">
            Browse all →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categoryCards.map(({ category, sample, count }) => (
            <Link
              key={category}
              to={`/search?category=${encodeURIComponent(category)}`}
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-neutral-100 dark:bg-neutral-900"
            >
              {sample && <MediaFrame item={sample} className="!aspect-auto h-full" />}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 text-white">
                <div className="text-base font-semibold leading-tight">{category}</div>
                <div className="text-xs text-white/80 tabular-nums mt-0.5">
                  {count} {count === 1 ? 'item' : 'items'}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Images */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-neutral-950 dark:text-white">
            Trending now
          </h2>
          <Link to="/" className="text-xs font-semibold text-[#1E40AF] dark:text-blue-400 hover:underline whitespace-nowrap">
            Full feed →
          </Link>
        </div>
        <div className="columns-2 md:columns-3 lg:columns-6 gap-4">
          {trending.map((item) => (
            <ImageCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Editor's Picks */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-neutral-950 dark:text-white">
              Editor&rsquo;s picks
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Standout lighting, proportion, and archival composition.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {editorsPicks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openModalImage(item)}
              className="group text-left rounded-2xl overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
            >
              <div className="rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                <MediaFrame item={item} className="!aspect-[4/3]" />
              </div>
              <div className="mt-3 space-y-1">
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  {item.category} · {item.creator}
                </div>
                <h3 className="text-base font-semibold text-neutral-950 dark:text-white group-hover:text-[#1E40AF] dark:group-hover:text-blue-400 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recommended For You */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-neutral-950 dark:text-white">
              Recommended for you
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Adapted locally from your saved wishlist and recently viewed references.
            </p>
          </div>
          <Link to="/ai-discovery" className="text-xs font-semibold text-[#1E40AF] dark:text-blue-400 hover:underline whitespace-nowrap">
            Open AI Picks →
          </Link>
        </div>
        <div className="columns-2 md:columns-4 gap-5">
          {recommended.map((item) => (
            <ImageCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Trending Collections */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-neutral-950 dark:text-white">
            Trending collections
          </h2>
          <Link to="/collections" className="text-xs font-semibold text-[#1E40AF] dark:text-blue-400 hover:underline whitespace-nowrap">
            All collections →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.slice(0, 6).map((col) => (
            <CollectionCard key={col.id} collection={col} />
          ))}
        </div>
      </section>

      {/* Most Saved & Recently Added */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-4 border-t border-neutral-200 dark:border-neutral-800">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
            Most saved
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {mostSaved.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openModalImage(item)}
                className="group text-left"
              >
                <div className="rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                  <MediaFrame item={item} className="!aspect-[3/4]" />
                </div>
                <p className="mt-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 truncate">
                  {item.title}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
            Recently added
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {recentlyAdded.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openModalImage(item)}
                className="group text-left"
              >
                <div className="rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                  <MediaFrame item={item} className="!aspect-[4/3]" />
                </div>
                <p className="mt-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 truncate">
                  {item.title}
                </p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
