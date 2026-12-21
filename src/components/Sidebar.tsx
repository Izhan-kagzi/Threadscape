import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import {
  Bookmark,
  Compass,
  FolderOpen,
  Home,
  Info,
  Link2,
  Mail,
  Search,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { usePixora } from '../context/PixoraContext';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/search', label: 'Discover', icon: Search },
  { to: '/ai-discovery', label: 'AI Picks', icon: Sparkles },
  { to: '/collections', label: 'Collections', icon: FolderOpen },
  { to: '/wishlist', label: 'Wishlist', icon: Bookmark },
  { to: '/about', label: 'About Us', icon: Info },
  { to: '/contact', label: 'Contact Us', icon: Mail },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const { wishlistIds, collections, setImporterOpen, setAIAssistantOpen } = usePixora();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] lg:hidden"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile navigation drawer"
            className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white dark:bg-[#111113] border-r border-neutral-200 dark:border-neutral-800 flex flex-col lg:hidden"
          >
            <div className="flex items-center justify-between px-5 h-16 border-b border-neutral-200 dark:border-neutral-800">
              <span className="font-display text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                Threadscape
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {LINKS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-950 dark:text-white'
                        : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900 hover:text-neutral-950 dark:hover:text-white'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </span>
                  {label === 'Wishlist' && wishlistIds.length > 0 && (
                    <span className="text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                      {wishlistIds.length}
                    </span>
                  )}
                  {label === 'Collections' && collections.length > 0 && (
                    <span className="text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                      {collections.length}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setImporterOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
              >
                <Link2 className="w-4 h-4" />
                <span>Import from Pinterest</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setAIAssistantOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#1E40AF] dark:bg-blue-500 text-white hover:bg-[#1D358A] dark:hover:bg-blue-400 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Threadscape AI</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
