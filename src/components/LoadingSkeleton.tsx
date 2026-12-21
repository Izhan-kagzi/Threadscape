import React from 'react';

const SKELETON_ASPECTS = [
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-[2/3]',
  'aspect-square',
  'aspect-[16/10]',
  'aspect-[3/4]',
  'aspect-[4/5]',
  'aspect-[4/3]',
  'aspect-[9/16]',
  'aspect-square',
];

export const LoadingSkeleton: React.FC<{ count?: number }> = ({ count = 10 }) => {
  return (
    <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="break-inside-avoid">
          <div className={`w-full rounded-2xl skeleton-shimmer ${SKELETON_ASPECTS[idx % SKELETON_ASPECTS.length]}`} />
          <div className="mt-2.5 space-y-1.5 px-0.5">
            <div className="h-3.5 w-3/4 rounded skeleton-shimmer" />
            <div className="h-3 w-1/2 rounded skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
};
