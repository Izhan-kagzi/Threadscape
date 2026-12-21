import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { ImageMasonryGrid } from '../components/ImageMasonryGrid';
import { MediaFrame } from '../components/MediaFrame';
import { SEOHead } from '../components/SEOHead';
import { usePixora } from '../context/PixoraContext';

export const CollectionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    collections,
    allImages,
    renameCollection,
    deleteCollection,
    toggleImageInCollection,
  } = usePixora();

  const collection = collections.find((c) => c.id === id);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [showAddDrawer, setShowAddDrawer] = useState(false);

  const items = useMemo(() => {
    if (!collection) return [];
    return collection.imageIds
      .map((imgId) => allImages.find((img) => img.id === imgId))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [collection, allImages]);

  if (!collection) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-medium text-neutral-950 dark:text-white">
          Collection not found
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          This board may have been deleted or renamed.
        </p>
        <Link
          to="/collections"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-neutral-950 dark:bg-white text-white dark:text-neutral-950"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to collections</span>
        </Link>
      </main>
    );
  }

  const startEdit = () => {
    setEditName(collection.name);
    setEditDesc(collection.description);
    setEditing(true);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    renameCollection(collection.id, editName, editDesc);
    setEditing(false);
  };

  const handleDelete = () => {
    deleteCollection(collection.id);
    navigate('/collections');
  };

  const collectionCover = items[0]?.image;

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
      <SEOHead
        title={`${collection.name} Collection — Threadscape`}
        description={collection.description.slice(0, 158)}
        image={collectionCover}
        imageAlt={`${collection.name} visual board on Threadscape`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: collection.name,
          description: collection.description,
          numberOfItems: items.length,
        }}
      />
      <div>
        <Link
          to="/collections"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All collections</span>
        </Link>
      </div>

      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        {editing ? (
          <form onSubmit={saveEdit} className="w-full max-w-xl space-y-3">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-xl text-xl font-display font-medium bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
            />
            <textarea
              rows={2}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl text-sm bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 resize-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#1E40AF] dark:bg-blue-500 text-white"
              >
                Save changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-1.5 rounded-lg text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-neutral-950 dark:text-white">
              {collection.name}
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {collection.description}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums pt-0.5">
              {items.length} {items.length === 1 ? 'item' : 'items'} · Updated {collection.updatedAt}
            </p>
          </div>
        )}

        {!editing && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddDrawer((p) => !p)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1E40AF] dark:bg-blue-500 text-white hover:bg-[#1D358A] dark:hover:bg-blue-400 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add images</span>
            </button>
            <button
              type="button"
              onClick={startEdit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Rename</span>
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </section>

      {/* Expandable quick-add picker */}
      {showAddDrawer && (
        <section className="rounded-2xl bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Toggle images in &ldquo;{collection.name}&rdquo;
            </h2>
            <button
              type="button"
              onClick={() => setShowAddDrawer(false)}
              aria-label="Close picker"
              className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 gap-2.5 max-h-72 overflow-y-auto pr-1">
            {allImages.slice(0, 24).map((img) => {
              const included = collection.imageIds.includes(img.id);
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => toggleImageInCollection(collection.id, img.id)}
                  className={`relative rounded-xl overflow-hidden text-left transition-all ${
                    included ? 'ring-2 ring-[#1E40AF] dark:ring-blue-400' : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <MediaFrame item={img} className="!aspect-square" />
                  {included && (
                    <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#1E40AF] dark:bg-blue-500 text-white inline-flex items-center justify-center shadow">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      <ImageMasonryGrid
        items={items}
        initialLimit={40}
        onRemoveFromCollection={(imgId) => toggleImageInCollection(collection.id, imgId)}
        emptyState={
          <div className="py-12 space-y-3 max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              This board is ready for inspiration
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Click &ldquo;Add images&rdquo; above or save items from any discovery feed directly into this collection.
            </p>
          </div>
        }
      />
    </main>
  );
};
