import React from 'react';
import { Heart, Bookmark } from 'lucide-react';
import { usePixora } from '../context/PixoraContext';

interface WishlistButtonProps {
  imageId: string;
  variant?: 'solid' | 'ghost' | 'icon';
  className?: string;
}

export const WishlistButton: React.FC<WishlistButtonProps> = ({
  imageId,
  variant = 'solid',
  className = '',
}) => {
  const { isSaved, toggleWishlist } = usePixora();
  const saved = isSaved(imageId);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(imageId);
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
        aria-pressed={saved}
        className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] dark:focus-visible:ring-blue-400 ${
          saved
            ? 'bg-[#1E40AF] dark:bg-blue-500 text-white shadow-sm'
            : 'bg-white/95 dark:bg-neutral-900/90 text-neutral-900 dark:text-neutral-100 hover:bg-white dark:hover:bg-neutral-800 shadow-sm'
        } ${className}`}
      >
        <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
      </button>
    );
  }

  if (variant === 'ghost') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] ${
          saved
            ? 'text-[#1E40AF] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
            : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
        } ${className}`}
      >
        <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
        <span>{saved ? 'Saved' : 'Save'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-150 active:scale-[0.97] whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] ${
        saved
          ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900'
          : 'bg-[#1E40AF] hover:bg-[#1D358A] dark:bg-blue-500 dark:hover:bg-blue-400 text-white'
      } ${className}`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
      <span>{saved ? 'Saved' : 'Save'}</span>
    </button>
  );
};
