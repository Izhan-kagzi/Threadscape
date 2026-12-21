import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import { usePixora } from '../context/PixoraContext';
import { PixoraImage } from '../types';
import { ImageCard } from './ImageCard';

interface ImageMasonryGridProps {
  items: PixoraImage[];
  initialLimit?: number;
  pageSize?: number;
  onRemoveFromCollection?: (imageId: string) => void;
  onLoadMore?: () => void | Promise<unknown>;
  isLoadingMore?: boolean;
  emptyState?: React.ReactNode;
}

export const ImageMasonryGrid: React.FC<ImageMasonryGridProps> = ({
  items,
  initialLimit = 24,
  pageSize = 18,
  onRemoveFromCollection,
  onLoadMore,
  isLoadingMore = false,
  emptyState,
}) => {
  const { settings } = usePixora();
  const [visibleCount, setVisibleCount] = useState(initialLimit);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const visibleItems = useMemo(() => items.slice(0, visibleCount), [items, visibleCount]);
  const hasMoreLocal = visibleCount < items.length;
  const canLoadMore = hasMoreLocal || Boolean(onLoadMore);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !canLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || isLoadingMore) return;
        if (hasMoreLocal) {
          setVisibleCount((prev) => prev + pageSize);
        } else if (onLoadMore) {
          void onLoadMore();
        }
      },
      { rootMargin: '260px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, hasMoreLocal, isLoadingMore, onLoadMore, pageSize]);

  const handleManualLoadMore = () => {
    if (hasMoreLocal) {
      setVisibleCount((prev) => prev + pageSize);
    }
    if (onLoadMore && visibleCount + pageSize >= items.length) {
      void onLoadMore();
    }
  };

  const columnClasses =
    settings.density === 'compact'
      ? 'columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-3.5'
      : settings.density === 'spacious'
      ? 'columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6'
      : 'columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-5';

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        {emptyState ?? (
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-lg font-semibold text-neutral-900">
              No matching images
            </h3>
            <p className="text-sm text-neutral-500">
              Try clearing one of your filters or searching with broader keywords.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className={columnClasses}>
        {visibleItems.map((item, idx) => (
          <ImageCard
            key={item.id}
            item={item}
            showCaption={settings.showCaptions}
            priority={idx < 6}
            onRemoveFromCollection={
              onRemoveFromCollection ? () => onRemoveFromCollection(item.id) : undefined
            }
          />
        ))}
      </div>

      {/* Automatic infinite scroll sentinel + manual Load More fallback */}
      <div ref={sentinelRef} className="h-4" aria-hidden="true" />

      {canLoadMore && (
        <div className="mt-8 flex flex-col items-center gap-2">
          <button
            type="button"
            disabled={isLoadingMore}
            onClick={handleManualLoadMore}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-white border border-neutral-300 text-neutral-900 hover:bg-neutral-100 disabled:opacity-60 transition-colors"
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#1E40AF]" />
                <span>Loading more inspiration…</span>
              </>
            ) : (
              <>
                <span>Load more inspiration</span>
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </button>
          <span className="text-xs text-neutral-500 tabular-nums">
            Showing {visibleItems.length} of {items.length}
          </span>
        </div>
      )}
    </div>
  );
};
