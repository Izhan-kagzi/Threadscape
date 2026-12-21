import React, { useState } from 'react';
import { PixoraImage } from '../types';
import { ArtPlate } from './ArtPlate';

interface MediaFrameProps {
  item: PixoraImage;
  className?: string;
  priority?: boolean;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  item,
  className = '',
  priority = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const aspect =
    item.aspectClass ||
    (item.orientation === 'Landscape'
      ? 'aspect-[4/3]'
      : item.orientation === 'Square'
      ? 'aspect-square'
      : 'aspect-[3/4]');

  const shouldRenderImg = Boolean(item.image) && !hasError;

  return (
    <div
      className={`relative w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900 ${aspect} ${className}`}
    >
      {shouldRenderImg ? (
        <>
          {!loaded && (
            <div className="absolute inset-0 skeleton-shimmer" aria-hidden="true" />
          )}
          <img
            src={item.image}
            alt={item.title}
            loading={priority ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setHasError(true)}
            className={`w-full h-full object-cover transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      ) : (
        <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]">
          <ArtPlate item={item} />
        </div>
      )}
    </div>
  );
};
