import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, RotateCcw, SlidersHorizontal, TrendingUp } from 'lucide-react';
import { FilterPanel } from '../components/FilterPanel';
import { ImageMasonryGrid } from '../components/ImageMasonryGrid';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { SearchBar } from '../components/SearchBar';
import { usePixora } from '../context/PixoraContext';
import { TRENDING_SEARCHES } from '../data/collections';
import { FilterState, ImageCategory } from '../types';

export const SearchResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    allImages,
    recentSearches,
    addRecentSearch,
    discoverForView,
    loadMoreFromProviders,
    isAggregating,
  } = usePixora();

  const initialQuery = searchParams.get('q') ?? '';
  const initialCategory = searchParams.get('category') ?? 'All';

  const [query, setQuery] = useState(initialQuery);
  const [showFilters, setShowFilters] = useState(true);
  const [isLoadingResults, setIsLoadingResults] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    category: initialCategory,
    orientation: 'All',
    color: 'All',
    style: 'All',
    sortBy: 'Recommended',
  });

  useEffect(() => {
    setIsLoadingResults(true);
    const timer = window.setTimeout(() => setIsLoadingResults(false), 260);
    return () => window.clearTimeout(timer);
  }, [filters.category, filters.color, filters.orientation, filters.style, filters.sortBy]);

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
    const cat = searchParams.get('category');
    if (cat) {
      setFilters((prev) => ({ ...prev, category: cat }));
    }
  }, [searchParams]);

  // Automatically fetch live Unsplash matches for search queries and selected categories
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed && filters.category === 'All') return;
    const timer = window.setTimeout(() => {
      void discoverForView(filters.category as ImageCategory | 'All', trimmed || undefined);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [query, filters.category, discoverForView]);

  const handleApplyTerm = (term: string) => {
    setQuery(term);
    addRecentSearch(term);
    const next = new URLSearchParams(searchParams);
    next.set('q', term);
    setSearchParams(next);
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    let list = allImages.filter((item) => {
      if (filters.category !== 'All' && item.category !== filters.category) return false;
      if (filters.orientation !== 'All' && item.orientation !== filters.orientation) return false;
      if (filters.color !== 'All' && item.color !== filters.color) return false;
      if (filters.style !== 'All' && item.style !== filters.style) return false;

      if (tokens.length === 0) return true;

      const haystack = [
        item.title,
        item.description,
        item.category,
        item.color,
        item.style,
        item.orientation,
        item.creator,
        item.source,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();

      return tokens.every((tok) => haystack.includes(tok));
    });

    if (filters.sortBy === 'Most Popular') {
      list = [...list].sort((a, b) => b.popularity - a.popularity);
    } else if (filters.sortBy === 'Recently Added') {
      list = [...list].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    } else if (filters.sortBy === 'Trending') {
      list = [...list].sort(
        (a, b) => (b.trending ? 10 : 0) + b.popularity - ((a.trending ? 10 : 0) + a.popularity)
      );
    } else if (tokens.length > 0) {
      list = [...list].sort((a, b) => {
        const aTitle = tokens.some((t) => a.title.toLowerCase().includes(t)) ? 10 : 0;
        const bTitle = tokens.some((t) => b.title.toLowerCase().includes(t)) ? 10 : 0;
        return bTitle + b.popularity * 0.1 - (aTitle + a.popularity * 0.1);
      });
    }

    return list;
  }, [allImages, query, filters]);

  const resetAll = () => {
    setQuery('');
    setFilters({
      category: 'All',
      orientation: 'All',
      color: 'All',
      style: 'All',
      sortBy: 'Recommended',
    });
    setSearchParams({});
  };

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-6">
      {/* Prominent search header */}
      <section className="max-w-3xl space-y-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-neutral-950 dark:text-white">
            Discover &amp; search
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Instant search across titles, descriptions, categories, color palettes, styles, and tags.
          </p>
        </div>

        <SearchBar
          initialValue={query}
          onQueryChange={(val) => setQuery(val)}
          placeholder="Try 'ivory kurta pajama', 'black pathani', 'double breasted blazer', or 'shacket'..."
        />

        {/* Quick suggestions */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="inline-flex items-center gap-1 text-neutral-500 dark:text-neutral-400 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Trending:</span>
          </span>
          {TRENDING_SEARCHES.slice(0, 5).map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => handleApplyTerm(term)}
              className="text-neutral-700 dark:text-neutral-300 hover:text-[#1E40AF] dark:hover:text-blue-400 underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 transition-colors"
            >
              {term}
            </button>
          ))}
        </div>

        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-neutral-500 dark:text-neutral-400 font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span>Recent:</span>
            </span>
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleApplyTerm(term)}
                className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Filter toggle bar */}
      <div className="flex items-center justify-between gap-4 pt-2 border-t border-neutral-200 dark:border-neutral-800">
        <div className="text-sm text-neutral-600 dark:text-neutral-400 tabular-nums">
          <span className="font-semibold text-neutral-950 dark:text-white">{results.length}</span>{' '}
          {results.length === 1 ? 'result' : 'results'}
          {query.trim() ? ` for "${query.trim()}"` : ''}
        </div>
        <div className="flex items-center gap-2">
          {(query || filters.category !== 'All' || filters.orientation !== 'All' || filters.color !== 'All' || filters.style !== 'All') && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset all</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowFilters((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{showFilters ? 'Hide filters' : 'Show filters'}</span>
          </button>
        </div>
      </div>

      {showFilters && (
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onReset={resetAll}
          resultCount={results.length}
        />
      )}

      {/* Results grid with skeleton screen */}
      {isLoadingResults ? (
        <LoadingSkeleton count={12} />
      ) : (
        <ImageMasonryGrid
          items={results}
          initialLimit={30}
          pageSize={20}
          isLoadingMore={isAggregating}
          onLoadMore={() => {
            void loadMoreFromProviders(filters.category as ImageCategory | 'All', query.trim() || undefined);
          }}
          emptyState={
            <div className="max-w-md mx-auto space-y-3 py-10">
              <h2 className="text-lg font-semibold text-neutral-900">
                No results found
              </h2>
              <p className="text-sm text-neutral-500">
                Try a broader term like &ldquo;kurta&rdquo;, &ldquo;sherwani&rdquo;, or &ldquo;blazer&rdquo;, or clear your active filters.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-neutral-950 text-white"
              >
                Clear search &amp; filters
              </button>
            </div>
          }
        />
      )}
    </main>
  );
};
