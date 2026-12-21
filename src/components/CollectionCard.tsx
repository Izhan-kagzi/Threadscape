import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { usePixora } from '../context/PixoraContext';
import { Collection } from '../types';
import { MediaFrame } from './MediaFrame';

interface CollectionCardProps {
  collection: Collection;
}

export const CollectionCard: React.FC<CollectionCardProps> = ({ collection }) => {
  const { allImages } = usePixora();
  const items = collection.imageIds
    .map((id) => allImages.find((img) => img.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const cover = items[0];
  const secondary = items[1];
  const tertiary = items[2];

  return (
    <Link
      to={`/collections/${collection.id}`}
      className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] rounded-2xl"
    >
      {/* 3-tile editorial collage */}
      <div className="grid grid-cols-3 gap-1.5 h-52 rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800">
        <div className="col-span-2 h-full overflow-hidden">
          {cover ? (
            <MediaFrame item={cover} className="!aspect-auto h-full" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
              Empty board
            </div>
          )}
        </div>
        <div className="grid grid-rows-2 gap-1.5 h-full">
          <div className="overflow-hidden bg-neutral-200/60 dark:bg-neutral-800/70">
            {secondary && <MediaFrame item={secondary} className="!aspect-auto h-full" />}
          </div>
          <div className="overflow-hidden bg-neutral-200/60 dark:bg-neutral-800/70">
            {tertiary && <MediaFrame item={tertiary} className="!aspect-auto h-full" />}
          </div>
        </div>
      </div>

      {/* Caption */}
      <div className="mt-3 flex items-start justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-neutral-950 dark:text-white group-hover:text-[#1E40AF] dark:group-hover:text-blue-400 transition-colors truncate">
            {collection.name}
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 line-clamp-1">
            {collection.description}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 tabular-nums">
            {collection.imageIds.length} {collection.imageIds.length === 1 ? 'saved item' : 'saved items'}
          </p>
        </div>
        <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors shrink-0 mt-1" />
      </div>
    </Link>
  );
};
