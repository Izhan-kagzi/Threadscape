import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Info, Loader2 } from 'lucide-react';
import { DiscoveryProviderFilter } from '../context/PixoraContext';
import { PROVIDER_DESCRIPTORS, ProviderStatusMap } from '../services/imageDiscoveryService';

interface ProviderFilterBarProps {
  selected: DiscoveryProviderFilter;
  onSelect: (provider: DiscoveryProviderFilter) => void;
  isLoading?: boolean;
  notice?: string;
  providerStatus?: ProviderStatusMap;
}

export const ProviderFilterBar: React.FC<ProviderFilterBarProps> = ({
  selected,
  onSelect,
  isLoading = false,
  notice,
  providerStatus,
}) => {
  const activeDescriptor = PROVIDER_DESCRIPTORS.find((p) => p.id === selected);

  const isConfigured = (id: DiscoveryProviderFilter): boolean => {
    if (!providerStatus) return true;
    if (id === 'Unsplash') return providerStatus.unsplash;
    if (id === 'Pexels') return providerStatus.pexels;
    if (id === 'Pixabay') return providerStatus.pixabay;
    return true;
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-zinc-100/90 overflow-x-auto no-scrollbar max-w-full"
          role="tablist"
          aria-label="Image discovery sources"
        >
          {PROVIDER_DESCRIPTORS.map((provider) => {
            const isActive = selected === provider.id;
            const configured = isConfigured(provider.id);
            return (
              <button
                key={provider.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                title={
                  configured
                    ? provider.note
                    : `${provider.name} key not set on server yet — click to view setup details.`
                }
                onClick={() => onSelect(provider.id)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] ${
                  isActive
                    ? 'text-zinc-950 font-semibold'
                    : configured
                    ? 'text-zinc-600 hover:text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-700'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="threadscape-provider-pill"
                    transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                  />
                )}
                <span className="relative z-10">{provider.name}</span>
              </button>
            );
          })}
        </div>

        {isLoading && (
          <div className="inline-flex items-center gap-1.5 text-xs text-zinc-500 whitespace-nowrap shrink-0">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1E40AF]" />
            <span>Syncing live feed…</span>
          </div>
        )}
      </div>

      {notice && (
        <div className="flex flex-wrap items-start justify-between gap-2 rounded-xl bg-zinc-100/80 border border-zinc-200/80 px-4 py-2.5 text-xs text-zinc-700 leading-relaxed">
          <div className="flex items-start gap-2 min-w-0">
            <Info className="w-3.5 h-3.5 text-[#1E40AF] shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
          {activeDescriptor?.docsUrl && (
            <a
              href={activeDescriptor.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#1E40AF] hover:underline whitespace-nowrap shrink-0"
            >
              <span>API docs</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}
    </div>
  );
};
