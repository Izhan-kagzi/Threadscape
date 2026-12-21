import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ExternalLink, FolderPlus, Plus, Share2, Sparkles } from 'lucide-react';
import { ImageMasonryGrid } from '../components/ImageMasonryGrid';
import { MediaFrame } from '../components/MediaFrame';
import { SEOHead } from '../components/SEOHead';
import { WishlistButton } from '../components/WishlistButton';
import { usePixora } from '../context/PixoraContext';
import { getImageAIInsights, getRelatedImages } from '../utils/aiEngine';

export const ImageDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    allImages,
    collections,
    toggleImageInCollection,
    createCollection,
    shareImage,
    markViewed,
    askAIAboutImage,
  } = usePixora();

  const item = allImages.find((img) => img.id === id);
  const [showPicker, setShowPicker] = useState(false);
  const [newColName, setNewColName] = useState('');

  useEffect(() => {
    if (item) {
      markViewed(item.id);
    }
  }, [item, markViewed]);

  const related = useMemo(() => {
    if (!item) return [];
    return getRelatedImages(item, allImages, 10);
  }, [item, allImages]);

  const aiInsights = useMemo(() => (item ? getImageAIInsights(item) : null), [item]);

  const imageJsonLd = useMemo(
    () =>
      item
        ? {
            '@context': 'https://schema.org',
            '@type': 'ImageObject',
            name: item.title,
            description: item.description,
            author: { '@type': 'Person', name: item.creator },
            genre: item.category,
            keywords: item.tags.join(', '),
            contentUrl: item.image,
          }
        : null,
    [item]
  );

  if (!item) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-medium text-neutral-950 dark:text-white">
          Reference not found
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          This image may have been removed from your local library.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-neutral-950 dark:bg-white text-white dark:text-neutral-950"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to discovery</span>
        </Link>
      </main>
    );
  }

  const handleCreateCol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    createCollection(newColName, '', item.id);
    setNewColName('');
  };

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-14">
      <SEOHead
        title={`${item.title} — Threadscape`}
        description={item.description.slice(0, 158)}
        image={item.image}
        imageAlt={item.title}
        type="article"
        jsonLd={imageJsonLd}
      />
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back</span>
      </button>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Large media preview */}
        <div className="lg:col-span-7 bg-neutral-100 dark:bg-neutral-900 rounded-3xl p-4 sm:p-8 flex items-center justify-center border border-neutral-200/70 dark:border-neutral-800">
          <div className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-md">
            <MediaFrame item={item} priority />
          </div>
        </div>

        {/* Editorial metadata */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {item.category} · {item.style} · {item.orientation}
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-neutral-950 dark:text-white leading-tight">
              {item.title}
            </h1>
            <p className="text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {item.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <WishlistButton imageId={item.id} variant="solid" />
            <button
              type="button"
              onClick={() => setShowPicker((p) => !p)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Add to collection</span>
            </button>
            <button
              type="button"
              onClick={() => askAIAboutImage(item)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1E40AF] text-white hover:bg-[#1D358A] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI</span>
            </button>
            <button
              type="button"
              onClick={() => shareImage(item)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-300 text-neutral-900 hover:bg-neutral-100 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          </div>

          {showPicker && (
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-2.5">
              <div className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Save to collections
              </div>
              <div className="max-h-44 overflow-y-auto space-y-1">
                {collections.map((col) => {
                  const exists = col.imageIds.includes(item.id);
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => toggleImageInCollection(col.id, item.id)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <span className="truncate">{col.name}</span>
                      {exists && <Check className="w-3.5 h-3.5 text-[#1E40AF] dark:text-blue-400" />}
                    </button>
                  );
                })}
              </div>
              <form onSubmit={handleCreateCol} className="flex items-center gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <input
                  type="text"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="Create new collection..."
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg text-xs bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:border-[#1E40AF]"
                />
                <button
                  type="submit"
                  aria-label="Create collection"
                  className="p-2 rounded-lg bg-neutral-950 dark:bg-white text-white dark:text-neutral-950"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-4 pt-5 border-t border-neutral-200 dark:border-neutral-800 text-sm">
            <div>
              <dt className="text-xs text-neutral-500 dark:text-neutral-400">Creator</dt>
              <dd className="font-medium text-neutral-950 dark:text-white mt-0.5">{item.creator}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Source</dt>
              <dd className="font-medium text-neutral-950 mt-0.5">
                {item.source}
                {item.provider && item.provider !== item.source ? ` · ${item.provider}` : ''}
                {item.externalUrl && (
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#1E40AF] hover:underline"
                  >
                    <span>Original source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500 dark:text-neutral-400">Color family</dt>
              <dd className="font-medium text-neutral-950 dark:text-white mt-0.5">{item.color}</dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500 dark:text-neutral-400">Popularity</dt>
              <dd className="font-mono font-medium text-neutral-950 dark:text-white tabular-nums mt-0.5">
                {item.popularity} / 100
              </dd>
            </div>
            {item.exif && (
              <div className="col-span-2">
                <dt className="text-xs text-neutral-500 dark:text-neutral-400">Specifications</dt>
                <dd className="font-mono text-xs text-neutral-800 dark:text-neutral-200 mt-0.5">
                  {item.exif}
                  {item.dimensions ? ` · ${item.dimensions}` : ''}
                </dd>
              </div>
            )}
          </dl>

          <div className="space-y-2">
            <div className="text-xs text-neutral-500 dark:text-neutral-400">Color palette</div>
            <div className="flex flex-wrap items-center gap-3">
              {item.palette.map((hex, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span
                    className="w-6 h-6 rounded-lg border border-black/10 dark:border-white/10"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                    {hex}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {aiInsights && (
            <div className="rounded-2xl bg-[#F4F6FB] border border-blue-100 p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Threadscape AI Breakdown</span>
              </div>
              <div className="space-y-1.5 text-xs text-neutral-700 leading-relaxed">
                <p><span className="font-semibold text-neutral-900">Mood:</span> {aiInsights.mood}</p>
                <p><span className="font-semibold text-neutral-900">Palette harmony:</span> {aiInsights.harmony}</p>
                <p><span className="font-semibold text-neutral-900">Recommended use:</span> {aiInsights.pairing}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {aiInsights.suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => askAIAboutImage(item, prompt)}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-white border border-blue-100 text-neutral-800 hover:border-[#1E40AF] hover:text-[#1E40AF] transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="text-xs text-neutral-500">Related keywords</div>
            <div className="flex flex-wrap gap-x-3 gap-y-1.5">
              {item.tags.map((tag) => (
                <Link
                  key={tag}
                  to={`/search?q=${encodeURIComponent(tag)}`}
                  className="text-xs text-neutral-700 dark:text-neutral-300 hover:text-[#1E40AF] dark:hover:text-blue-400 underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Related visually similar images */}
      <section className="pt-10 border-t border-neutral-200 dark:border-neutral-800 space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-neutral-950 dark:text-white">
          Visually similar inspiration
        </h2>
        <ImageMasonryGrid items={related} initialLimit={10} />
      </section>
    </main>
  );
};
