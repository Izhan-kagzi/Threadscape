import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  ExternalLink,
  FolderPlus,
  MoreHorizontal,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { usePixora } from '../context/PixoraContext';
import { PixoraImage } from '../types';
import { MediaFrame } from './MediaFrame';
import { WishlistButton } from './WishlistButton';

interface ImageCardProps {
  item: PixoraImage;
  showCaption?: boolean;
  onRemoveFromCollection?: () => void;
  priority?: boolean;
}

export const ImageCard: React.FC<ImageCardProps> = ({
  item,
  showCaption = true,
  onRemoveFromCollection,
  priority = false,
}) => {
  const navigate = useNavigate();
  const {
    openModalImage,
    shareImage,
    collections,
    toggleImageInCollection,
    removeCustomImage,
    askAIAboutImage,
  } = usePixora();
  const [menuOpen, setMenuOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  return (
    <article className="group break-inside-avoid mb-5 relative">
      {/* Media frame */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => openModalImage(item)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openModalImage(item);
          }
        }}
        aria-label={`View details for ${item.title}`}
        className="relative rounded-[18px] overflow-hidden cursor-pointer bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
      >
        <MediaFrame item={item} priority={priority} />

        {/* Subtle hover contrast scrim & actions */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/30 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 pointer-events-none" />

        {/* Top bar on hover */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/search?category=${encodeURIComponent(item.category)}`);
            }}
            className="text-xs font-medium text-white/95 hover:text-white bg-black/45 backdrop-blur-sm px-2.5 py-1.5 rounded-lg truncate max-w-[140px] transition-colors"
          >
            {item.category}
          </button>
          <WishlistButton imageId={item.id} variant="solid" />
        </div>

        {/* Bottom bar on hover */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200">
          <p className="text-xs text-white/90 line-clamp-2 leading-snug font-medium pr-2">
            {item.description}
          </p>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                askAIAboutImage(item);
              }}
              aria-label={`Ask Threadscape AI about ${item.title}`}
              title="Ask AI about this image"
              className="w-8 h-8 rounded-full bg-[#1E40AF] text-white hover:bg-[#1D358A] inline-flex items-center justify-center transition-colors shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                shareImage(item);
              }}
              aria-label={`Share ${item.title}`}
              className="w-8 h-8 rounded-full bg-white/90 text-neutral-900 hover:bg-white inline-flex items-center justify-center transition-colors shadow-sm"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <div className="relative">
              <button
                ref={buttonRef}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                }}
                aria-label={`More options for ${item.title}`}
                aria-expanded={menuOpen}
                className="w-8 h-8 rounded-full bg-white/90 text-neutral-900 hover:bg-white inline-flex items-center justify-center transition-colors shadow-sm"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Contextual dropdown menu outside overflow-hidden frame */}
      {menuOpen && (
        <div
          ref={dropdownRef}
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 bottom-12 z-30 w-56 rounded-xl bg-white border border-neutral-200 shadow-xl py-1.5 text-sm"
        >
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              askAIAboutImage(item);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-[#1E40AF] font-medium hover:bg-blue-50/70 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Ask Threadscape AI</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate(`/image/${item.id}`);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-neutral-800 hover:bg-neutral-100 transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-neutral-500" />
            <span>Open full page</span>
          </button>

          {item.externalUrl && (
            <a
              href={item.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-neutral-800 hover:bg-neutral-100 transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-neutral-500" />
              <span>Original source</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              shareImage(item);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <Share2 className="w-4 h-4 text-neutral-500" />
            <span>Copy link</span>
          </button>

          <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />
          <div className="px-3.5 py-1 text-xs font-medium text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Save to collection</span>
          </div>
          <div className="max-h-36 overflow-y-auto">
            {collections.map((col) => {
              const inCol = col.imageIds.includes(item.id);
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => toggleImageInCollection(col.id, item.id)}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-1.5 text-left text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  <span className="truncate">{col.name}</span>
                  {inCol && <Check className="w-3.5 h-3.5 text-[#1E40AF] dark:text-blue-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {onRemoveFromCollection && (
            <>
              <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onRemoveFromCollection();
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove from board</span>
              </button>
            </>
          )}

          {item.isImported && (
            <>
              <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  removeCustomImage(item.id);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete imported item</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* Clean unboxed editorial caption */}
      {showCaption && (
        <div className="mt-2.5 px-0.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3
              onClick={() => openModalImage(item)}
              className="text-[13.5px] font-semibold text-zinc-900 leading-snug truncate cursor-pointer hover:text-[#1E40AF] transition-colors"
            >
              {item.title}
            </h3>
            <p className="text-xs text-zinc-500 truncate mt-0.5">
              {item.creator} · {item.provider ?? item.source}
            </p>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                askAIAboutImage(item);
              }}
              aria-label={`Ask AI about ${item.title}`}
              title="Ask AI"
              className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#1E40AF] hover:bg-blue-50 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
            <WishlistButton
              imageId={item.id}
              variant="icon"
              className="!w-7 !h-7 !bg-transparent hover:!bg-neutral-200/70 !shadow-none text-neutral-500 shrink-0"
            />
          </div>
        </div>
      )}
    </article>
  );
};
