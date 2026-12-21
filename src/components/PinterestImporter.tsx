import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, ExternalLink, ImagePlus, Link2, X } from 'lucide-react';
import { COLORS, FILTER_CATEGORIES, ORIENTATIONS, STYLES } from '../data/collections';
import { usePixora } from '../context/PixoraContext';
import { ImageCategory, ImageColor, ImageOrientation, ImageStyle, PixoraImage } from '../types';

function extractPinterestInfo(rawUrl: string): {
  valid: boolean;
  isPinterest: boolean;
  pinId?: string;
  normalizedUrl?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { valid: false, isPinterest: false };
  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return { valid: false, isPinterest: false };
  }

  const host = parsed.hostname.toLowerCase();
  const isPinterest = host.includes('pinterest.') || host === 'pin.it';
  if (!isPinterest) {
    return { valid: true, isPinterest: false, normalizedUrl: parsed.toString() };
  }

  const match = parsed.pathname.match(/\/pin\/(?:[^/]+-)?(\d+)/);
  return {
    valid: true,
    isPinterest: true,
    pinId: match ? match[1] : undefined,
    normalizedUrl: parsed.toString(),
  };
}

export const PinterestImporter: React.FC = () => {
  const { isImporterOpen, setImporterOpen, collections, addImportedImage } = usePixora();
  const [pinUrl, setPinUrl] = useState('');
  const [checked, setChecked] = useState(false);

  // Manual image entry fields
  const [imageUrl, setImageUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ImageCategory>('Kurta Pajama');
  const [color, setColor] = useState<ImageColor>('Beige');
  const [orientation, setOrientation] = useState<ImageOrientation>('Portrait');
  const [style, setStyle] = useState<ImageStyle>('Minimal');
  const [collectionId, setCollectionId] = useState('');
  const [previewFailed, setPreviewFailed] = useState(false);

  const info = useMemo(() => extractPinterestInfo(pinUrl), [pinUrl]);

  const handleClose = () => {
    setImporterOpen(false);
    setChecked(false);
  };

  const handleInspect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinUrl.trim()) return;
    setChecked(true);
    if (info.valid && !info.isPinterest && /\.(jpg|jpeg|png|webp|avif|gif)(\?|$)/i.test(pinUrl)) {
      setImageUrl(info.normalizedUrl ?? pinUrl.trim());
      setPreviewFailed(false);
    }
    if (info.pinId && !title) {
      setTitle(`Pinterest Reference #${info.pinId.slice(-6)}`);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const cleanImg = imageUrl.trim();
    const newItem: PixoraImage = {
      id: `custom-${Date.now().toString(36)}`,
      title: title.trim(),
      description:
        description.trim() ||
        'Manually imported visual reference saved locally in your Threadscape library.',
      image: cleanImg || undefined,
      category,
      tags: [category.toLowerCase(), style.toLowerCase(), color.toLowerCase(), 'imported'],
      color,
      orientation,
      style,
      creator: info.isPinterest ? 'Pinterest Reference' : 'Personal Import',
      source: info.isPinterest ? 'Pinterest' : 'Manual URL',
      provider: info.isPinterest ? 'Pinterest' : 'Curated',
      popularity: 85,
      addedAt: new Date().toISOString().slice(0, 10),
      aspectClass:
        orientation === 'Landscape'
          ? 'aspect-[4/3]'
          : orientation === 'Square'
          ? 'aspect-square'
          : 'aspect-[3/4]',
      motif:
        category === 'Kurta Pajama' ||
        category === 'Pathani' ||
        category === 'Shawl' ||
        category === 'Sherwani' ||
        category === 'Handwork'
          ? 'fashion-silhouette'
          : category === 'Jodhpuri' || category === 'Open Jodhpuri' || category === 'Indo-Western'
          ? 'wallpaper-waves'
          : category === 'Blazer' || category === 'Double Breasted Blazer' || category === 'Stitched Pant Shirt'
          ? 'architecture-grid'
          : 'minimalism-zen',
      palette:
        color === 'Blue'
          ? ['#E0E9F8', '#6B90D4', '#1E40AF', '#0E1C44']
          : color === 'Black'
          ? ['#2A2B2E', '#191A1D', '#52555C', '#0B0B0D']
          : color === 'Green'
          ? ['#E4ECE6', '#698C72', '#2E543A', '#132418']
          : color === 'Red'
          ? ['#F5EAE8', '#C8483E', '#8A231B', '#2C1311']
          : ['#EFEAE1', '#C8B89F', '#8E7B62', '#2D2721'],
      isImported: true,
      externalUrl: info.normalizedUrl || cleanImg || undefined,
    };

    addImportedImage(newItem, collectionId || undefined);
    setPinUrl('');
    setImageUrl('');
    setTitle('');
    setDescription('');
    setChecked(false);
    setPreviewFailed(false);
    setImporterOpen(false);
  };

  return (
    <AnimatePresence>
      {isImporterOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Import from Pinterest"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 shadow-2xl p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <h2 className="font-display text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
                  Import from Pinterest
                </h2>
                <p className="text-sm text-neutral-500 mt-1">
                  Optional link-out helper — Threadscape populates automatically without manual Pinterest pasting.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close importer"
                className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step 1: Validate Pinterest URL */}
            <form onSubmit={handleInspect} className="mt-5 space-y-3">
              <label
                htmlFor="pin-url-input"
                className="block text-xs font-semibold text-neutral-700"
              >
                Pinterest Pin URL
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Link2 className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="pin-url-input"
                    type="text"
                    value={pinUrl}
                    onChange={(e) => {
                      setPinUrl(e.target.value);
                      setChecked(false);
                    }}
                    placeholder="https://www.pinterest.com/pin/123456789/"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl text-sm bg-neutral-100 border border-neutral-200 text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-neutral-950 text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  Inspect Link
                </button>
              </div>
            </form>

            {/* Honest frontend-only validation feedback */}
            {checked && (
              <div className="mt-4">
                {!info.valid ? (
                  <div className="rounded-2xl p-4 bg-red-50 border border-red-200 flex items-start gap-3">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-red-800 leading-relaxed">
                      That doesn&rsquo;t look like a valid URL. Try pasting a link like{' '}
                      <span className="font-mono">https://www.pinterest.com/pin/123456789/</span>.
                    </div>
                  </div>
                ) : info.isPinterest ? (
                  <div className="rounded-2xl p-4 bg-neutral-50 border border-neutral-200 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div className="text-xs text-neutral-700 leading-relaxed">
                        <span className="font-semibold text-neutral-900">
                          Pinterest link recognized
                        </span>
                        {info.pinId && (
                          <span>
                            {' '}— Pin ID <span className="font-mono font-medium">{info.pinId}</span>.
                          </span>
                        )}
                        <p className="mt-1 text-neutral-500">
                          Threadscape never scrapes Pinterest or bypasses access controls. You can open the official pin directly or use the official Pinterest embed link below.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {info.normalizedUrl && (
                        <a
                          href={info.normalizedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-neutral-200 text-neutral-900 hover:bg-neutral-100 transition-colors"
                        >
                          <span>Open on Pinterest</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {info.pinId && (
                        <a
                          href={`https://assets.pinterest.com/ext/embed.html?id=${encodeURIComponent(info.pinId)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-neutral-200 text-[#1E40AF] hover:bg-blue-50 transition-colors"
                        >
                          <span>Official Pin Embed</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl p-4 bg-neutral-50 border border-neutral-200 text-xs text-neutral-600">
                    Valid web link detected. You can paste a direct image URL below along with your notes to save it to Threadscape.
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Manual details & preview */}
            <form onSubmit={handleSave} className="mt-6 pt-5 border-t border-neutral-200 dark:border-neutral-800 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                <ImagePlus className="w-4 h-4 text-[#1E40AF] dark:text-blue-400" />
                <span>Add reference details</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-3">
                  <div>
                    <label htmlFor="imp-img-url" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Direct Image URL (optional)
                    </label>
                    <input
                      id="imp-img-url"
                      type="text"
                      value={imageUrl}
                      onChange={(e) => {
                        setImageUrl(e.target.value);
                        setPreviewFailed(false);
                      }}
                      placeholder="https://example.com/photo.jpg"
                      className="w-full px-3 py-2 rounded-xl text-sm bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                  <div>
                    <label htmlFor="imp-title" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Title *
                    </label>
                    <input
                      id="imp-title"
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Sunlit Travertine Bathroom"
                      className="w-full px-3 py-2 rounded-xl text-sm bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                  <div>
                    <label htmlFor="imp-desc" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Description
                    </label>
                    <textarea
                      id="imp-desc"
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Notes on palette, texture, or lighting..."
                      className="w-full px-3 py-2 rounded-xl text-sm bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-[#1E40AF] resize-none"
                    />
                  </div>
                </div>

                {/* Live preview */}
                <div className="rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 min-h-[150px] flex items-center justify-center p-2">
                  {imageUrl.trim() && !previewFailed ? (
                    <img
                      src={imageUrl.trim()}
                      alt="Import preview"
                      referrerPolicy="no-referrer"
                      onError={() => setPreviewFailed(true)}
                      className="w-full h-44 object-cover rounded-xl"
                    />
                  ) : (
                    <div className="text-center px-3 text-xs text-neutral-500 dark:text-neutral-400">
                      {previewFailed
                        ? 'Preview blocked or unavailable — a curated placeholder plate will be used.'
                        : 'Optional image preview appears here.'}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ImageCategory)}
                    className="w-full px-2.5 py-2 rounded-lg text-xs bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
                  >
                    {FILTER_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Color</label>
                  <select
                    value={color}
                    onChange={(e) => setColor(e.target.value as ImageColor)}
                    className="w-full px-2.5 py-2 rounded-lg text-xs bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
                  >
                    {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Style</label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value as ImageStyle)}
                    className="w-full px-2.5 py-2 rounded-lg text-xs bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
                  >
                    {STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Orientation</label>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value as ImageOrientation)}
                    className="w-full px-2.5 py-2 rounded-lg text-xs bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
                  >
                    {ORIENTATIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <select
                  value={collectionId}
                  onChange={(e) => setCollectionId(e.target.value)}
                  aria-label="Save to collection"
                  className="px-3 py-2 rounded-xl text-xs bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
                >
                  <option value="">Wishlist only (no collection)</option>
                  {collections.map((col) => (
                    <option key={col.id} value={col.id}>
                      Add to: {col.name}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2 justify-end">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2 rounded-xl text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#1E40AF] dark:bg-blue-500 text-white hover:bg-[#1D358A] dark:hover:bg-blue-400 transition-colors"
                  >
                    Save to Wishlist
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
