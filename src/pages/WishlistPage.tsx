import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Download, FolderPlus, Link2, Search } from 'lucide-react';
import { CollectionCard } from '../components/CollectionCard';
import { ImageMasonryGrid } from '../components/ImageMasonryGrid';
import { usePixora } from '../context/PixoraContext';

export const WishlistPage: React.FC = () => {
  const {
    allImages,
    wishlistIds,
    collections,
    setImporterOpen,
    exportUserData,
  } = usePixora();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const savedImages = useMemo(
    () =>
      wishlistIds
        .map((id) => allImages.find((img) => img.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [allImages, wishlistIds]
  );

  const availableCategories = useMemo(() => {
    const cats = new Set(savedImages.map((i) => i.category));
    return ['All', ...Array.from(cats)];
  }, [savedImages]);

  const filteredSaved = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return savedImages.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [savedImages, selectedCategory, searchTerm]);

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-10">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-neutral-950 dark:text-white">
            Wishlist
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 tabular-nums">
            {savedImages.length} {savedImages.length === 1 ? 'saved reference' : 'saved references'} stored privately in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setImporterOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Import from Pinterest</span>
          </button>
          <button
            type="button"
            onClick={exportUserData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <Link
            to="/collections"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 hover:opacity-90 transition-opacity"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Manage collections</span>
          </Link>
        </div>
      </section>

      {savedImages.length === 0 ? (
        <div className="py-20 text-center max-w-md mx-auto space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center text-neutral-500">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-medium text-neutral-950 dark:text-white">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Save images from the discovery feed or import a reference link to build your personal inspiration library. Everything stays saved across sessions.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#1E40AF] dark:bg-blue-500 text-white hover:opacity-95 transition-opacity"
            >
              Explore feed
            </Link>
            <button
              type="button"
              onClick={() => setImporterOpen(true)}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              Import link
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Filter controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selectedCategory === cat
                      ? 'bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
                      : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter saved items..."
                aria-label="Filter saved images"
                className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>
          </div>

          <ImageMasonryGrid
            items={filteredSaved}
            initialLimit={36}
            emptyState={
              <div className="py-10 text-sm text-neutral-500 dark:text-neutral-400">
                No saved images match &ldquo;{searchTerm}&rdquo;.
              </div>
            }
          />
        </>
      )}

      {/* Quick collections preview */}
      {collections.length > 0 && (
        <section className="pt-10 border-t border-neutral-200 dark:border-neutral-800 space-y-5">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-medium text-neutral-950 dark:text-white">
              Your collections
            </h2>
            <Link to="/collections" className="text-xs font-semibold text-[#1E40AF] dark:text-blue-400 hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.slice(0, 3).map((col) => (
              <CollectionCard key={col.id} collection={col} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
