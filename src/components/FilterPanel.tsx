import React from 'react';
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { COLOR_SWATCH_MAP, COLORS, FILTER_CATEGORIES, ORIENTATIONS, STYLES } from '../data/collections';
import { FilterState, SortOption } from '../types';

const SORT_OPTIONS: SortOption[] = ['Recommended', 'Most Popular', 'Recently Added', 'Trending'];

interface FilterPanelProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  resultCount: number;
  onClose?: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onChange,
  onReset,
  resultCount,
  onClose,
}) => {
  const activeCount = [
    filters.category !== 'All',
    filters.orientation !== 'All',
    filters.color !== 'All',
    filters.style !== 'All',
  ].filter(Boolean).length;

  const setField = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200/80 dark:border-neutral-800">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Refine Discovery
          </h2>
          <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
            · {resultCount} {resultCount === 1 ? 'result' : 'results'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {(activeCount > 0 || filters.sortBy !== 'Recommended') && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Category */}
        <div className="space-y-2.5 lg:col-span-2">
          <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            Category
          </label>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setField('category', 'All')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filters.category === 'All'
                  ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                  : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              All
            </button>
            {FILTER_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setField('category', cat)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filters.category === cat
                    ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                    : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Orientation */}
        <div className="space-y-2.5">
          <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            Orientation
          </label>
          <div className="flex flex-wrap gap-1.5">
            {['All', ...ORIENTATIONS].map((ori) => (
              <button
                key={ori}
                type="button"
                onClick={() => setField('orientation', ori)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filters.orientation === ori
                    ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                    : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                }`}
              >
                {ori}
              </button>
            ))}
          </div>
        </div>

        {/* Style */}
        <div className="space-y-2.5">
          <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            Style
          </label>
          <div className="flex flex-wrap gap-1.5">
            {['All', ...STYLES].map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setField('style', style)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filters.style === style
                    ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                    : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        {/* Sort */}
        <div className="space-y-2.5">
          <label
            htmlFor="pixora-sort"
            className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400"
          >
            Sort by
          </label>
          <select
            id="pixora-sort"
            value={filters.sortBy}
            onChange={(e) => setField('sortBy', e.target.value as SortOption)}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 border border-transparent focus:border-[#1E40AF] dark:focus:border-blue-400 focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Color swatches row */}
      <div className="pt-4 border-t border-neutral-200/70 dark:border-neutral-800/80 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 mr-2">
          Color
        </span>
        <button
          type="button"
          onClick={() => setField('color', 'All')}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            filters.color === 'All'
              ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
              : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
          }`}
        >
          Any
        </button>
        {COLORS.map((color) => {
          const active = filters.color === color;
          return (
            <button
              key={color}
              type="button"
              onClick={() => setField('color', color)}
              className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                active
                  ? 'border-neutral-950 dark:border-white bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                  : 'border-neutral-200 dark:border-neutral-700/80 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                style={{ background: COLOR_SWATCH_MAP[color] }}
                aria-hidden="true"
              />
              <span>{color}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
