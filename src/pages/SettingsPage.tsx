import React from 'react';
import { Download, RotateCcw, Trash2 } from 'lucide-react';
import { FILTER_CATEGORIES } from '../data/collections';
import { usePixora } from '../context/PixoraContext';
import { GridDensity } from '../types';

export const SettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    toggleFavoriteCategory,
    recentSearches,
    recentlyViewedIds,
    clearRecentSearches,
    clearRecentlyViewed,
    exportUserData,
    resetDemoData,
    showToast,
  } = usePixora();

  const densityOptions: Array<{ value: GridDensity; label: string; detail: string }> = [
    { value: 'compact', label: 'Compact', detail: 'More columns per row' },
    { value: 'balanced', label: 'Balanced', detail: 'Default editorial rhythm' },
    { value: 'spacious', label: 'Spacious', detail: 'Larger frames and breathing room' },
  ];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 space-y-10">
      <header className="pb-6 border-b border-neutral-200 dark:border-neutral-800 space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-neutral-950 dark:text-white">
          Preferences
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Customize your visual discovery experience. All preferences persist locally in your browser.
        </p>
      </header>

      {/* Grid layout */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-neutral-950">Feed layout</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {densityOptions.map((opt) => {
            const active = settings.density === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateSettings({ density: opt.value })}
                className={`text-left px-4 py-3.5 rounded-2xl border transition-colors ${
                  active
                    ? 'border-[#1E40AF] dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121215] hover:bg-neutral-50 dark:hover:bg-neutral-900'
                }`}
              >
                <div className={`text-sm font-semibold ${active ? 'text-[#1E40AF] dark:text-blue-300' : 'text-neutral-900 dark:text-neutral-100'}`}>
                  {opt.label}
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  {opt.detail}
                </div>
              </button>
            );
          })}
        </div>

        <label className="flex items-center justify-between gap-4 pt-2 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
              Show captions below images
            </div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">
              Turn off for a pure edge-to-edge visual masonry wall.
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.showCaptions}
            onChange={(e) => {
              updateSettings({ showCaptions: e.target.checked });
              showToast('Display preference updated', 'info');
            }}
            className="w-5 h-5 accent-[#1E40AF] rounded cursor-pointer"
          />
        </label>
      </section>

      {/* Taste interests */}
      <section className="space-y-4 pt-6 border-t border-neutral-200 dark:border-neutral-800">
        <div>
          <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
            Preferred interests
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Select categories to gently personalize your Home feed and Explore recommendations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_CATEGORIES.map((category) => {
            const active = settings.favoriteCategories.includes(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() => toggleFavoriteCategory(category)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors border ${
                  active
                    ? 'border-neutral-950 dark:border-white bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121215] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Data & history */}
      <section className="space-y-4 pt-6 border-t border-neutral-200 dark:border-neutral-800">
        <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
          Local storage &amp; history
        </h2>

        <div className="divide-y divide-neutral-200 dark:divide-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121215] overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                Search history
              </div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                {recentSearches.length} saved recent {recentSearches.length === 1 ? 'query' : 'queries'}
              </div>
            </div>
            <button
              type="button"
              onClick={clearRecentSearches}
              disabled={recentSearches.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                Recently viewed
              </div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                {recentlyViewedIds.length} tracked {recentlyViewedIds.length === 1 ? 'image' : 'images'}
              </div>
            </div>
            <button
              type="button"
              onClick={clearRecentlyViewed}
              disabled={recentlyViewedIds.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                Export library backup
              </div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                Download your wishlist, collections, and custom imports as JSON.
              </div>
            </div>
            <button
              type="button"
              onClick={exportUserData}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 hover:opacity-90 transition-opacity"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <div className="text-sm font-medium text-red-600 dark:text-red-400">
                Reset workspace
              </div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                Restore default starter collections and clear locally saved changes.
              </div>
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
