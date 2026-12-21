import React from 'react';
import { motion } from 'framer-motion';
import { ALL_CATEGORIES } from '../data/collections';

interface CategoryChipsProps {
  selected: string;
  onSelect: (category: string) => void;
  className?: string;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({
  selected,
  onSelect,
  className = '',
}) => {
  return (
    <div
      role="tablist"
      aria-label="Filter by category"
      className={`flex items-center gap-5 overflow-x-auto no-scrollbar ${className}`}
    >
      {ALL_CATEGORIES.map((category) => {
        const isActive = selected === category;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(category)}
            className={`relative py-2.5 text-[13.5px] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] rounded ${
              isActive
                ? 'font-semibold text-zinc-950'
                : 'font-medium text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <span>{category}</span>
            {isActive && (
              <motion.span
                layoutId="threadscape-category-underline"
                transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#1E40AF] rounded-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
