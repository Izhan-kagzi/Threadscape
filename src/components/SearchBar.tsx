import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Clock, Search, TrendingUp, X } from 'lucide-react';
import { TRENDING_SEARCHES } from '../data/collections';
import { usePixora } from '../context/PixoraContext';

interface SearchBarProps {
  initialValue?: string;
  onQueryChange?: (q: string) => void;
  placeholder?: string;
  className?: string;
  compact?: boolean;
  autoFocus?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  initialValue = '',
  onQueryChange,
  placeholder = 'Search styles, colors, ideas...',
  className = '',
  compact = false,
  autoFocus = false,
}) => {
  const navigate = useNavigate();
  const { allImages, recentSearches, addRecentSearch } = usePixora();
  const [query, setQuery] = useState(initialValue);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const matchedTitles = allImages
      .filter(
        (img) =>
          img.title.toLowerCase().includes(q) ||
          img.category.toLowerCase().includes(q) ||
          img.tags.some((t) => t.toLowerCase().includes(q)) ||
          img.color.toLowerCase().includes(q)
      )
      .slice(0, 6);
    return matchedTitles;
  }, [allImages, query]);

  const submitSearch = (value: string) => {
    const clean = value.trim();
    if (!clean) return;
    addRecentSearch(clean);
    setQuery(clean);
    setIsOpen(false);
    if (onQueryChange) {
      onQueryChange(clean);
    }
    navigate(`/search?q=${encodeURIComponent(clean)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSearch(query);
  };

  const handleChange = (val: string) => {
    setQuery(val);
    setIsOpen(true);
    if (onQueryChange) {
      onQueryChange(val);
    }
  };

  const handleClear = () => {
    setQuery('');
    if (onQueryChange) {
      onQueryChange('');
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search
          className={`pointer-events-none absolute left-3.5 text-neutral-400 dark:text-neutral-500 ${
            compact ? 'w-4 h-4' : 'w-[18px] h-[18px]'
          }`}
        />
        <input
          type="text"
          value={query}
          autoFocus={autoFocus}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search visual inspiration"
          className={`w-full rounded-xl bg-neutral-100/90 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 dark:placeholder:text-neutral-500 focus:outline-none focus:bg-white dark:focus:bg-neutral-900 focus:border-[#1E40AF] dark:focus:border-blue-400 focus:ring-2 focus:ring-[#1E40AF]/15 transition-all ${
            compact ? 'pl-10 pr-8 py-2 text-sm' : 'pl-11 pr-10 py-2.5 text-[15px]'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-2.5 p-1 rounded-md text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {isOpen && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xl overflow-hidden">
          {query.trim().length > 0 ? (
            <div className="p-2">
              <div className="px-3 py-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Matching results
              </div>
              {suggestions.length > 0 ? (
                <div className="space-y-0.5">
                  {suggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => submitSearch(item.title)}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                          {item.category} · {item.color} · {item.style}
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => submitSearch(query)}
                    className="w-full flex items-center gap-2 px-3 py-2 mt-1 border-t border-neutral-100 dark:border-neutral-800 text-sm font-medium text-[#1E40AF] dark:text-blue-400 hover:bg-blue-50/60 dark:hover:bg-blue-950/30 rounded-b-lg transition-colors"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                  </button>
                </div>
              ) : (
                <div className="px-3 py-4 text-sm text-neutral-500 dark:text-neutral-400">
                  No direct title match. Press Enter to search all tags and descriptions.
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 space-y-3">
              {recentSearches.length > 0 && (
                <div>
                  <div className="px-2 pb-1.5 flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Recent searches</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => submitSearch(term)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="px-2 pb-1.5 flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Trending searches</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5">
                  {TRENDING_SEARCHES.slice(0, 6).map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => submitSearch(term)}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left"
                    >
                      <span className="truncate">{term}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
