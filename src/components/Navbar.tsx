import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, Settings } from 'lucide-react';
import { SearchBar } from './SearchBar';

interface NavbarProps {
  onOpenMobileMenu: () => void;
}

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/search', label: 'Discover' },
  { to: '/ai-discovery', label: 'AI Picks' },
  { to: '/collections', label: 'Collections' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenMobileMenu }) => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-white/88 backdrop-blur-xl border-b border-zinc-200/80 shadow-[0_1px_16px_-8px_rgba(9,9,11,0.12)]'
          : 'bg-[#fafafa]/85 backdrop-blur-md border-b border-zinc-200/50'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Clean single-line brand wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            <Menu className="w-[18px] h-[18px]" />
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] rounded-lg"
          >
            <span className="w-7 h-7 rounded-lg bg-zinc-950 text-white inline-flex items-center justify-center transition-transform duration-200 group-hover:scale-105 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden="true">
                <path
                  d="M5 17C7.5 11.5 10.5 7 15.5 7C17.4 7 19 8.2 19 10.1C19 13.8 13.5 13.6 10.8 17"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <circle cx="17.5" cy="16.5" r="2" fill="#60A5FA" />
              </svg>
            </span>
            <span className="font-display text-[21px] font-semibold tracking-tight text-zinc-950">
              Threadscape
            </span>
          </Link>
        </div>

        {/* Zone 2: Clean typographic navigation links with sliding underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-6 shrink-0"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative py-5 text-[13px] xl:text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] rounded ${
                  isActive ? 'text-zinc-950 font-semibold' : 'text-zinc-500 hover:text-zinc-950'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="threadscape-nav-underline"
                      transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                      className="absolute left-0 right-0 bottom-0 h-[2px] bg-zinc-950 rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Minimal search & settings */}
        <div className="flex items-center gap-2 flex-1 justify-end max-w-[240px] xl:max-w-[280px] min-w-0">
          {location.pathname !== '/search' && (
            <div className="hidden md:block flex-1 min-w-[160px] max-w-[240px]">
              <SearchBar
                compact
                placeholder="Search looks..."
                className="[&_input]:rounded-xl [&_input]:bg-zinc-100/90 [&_input]:border-transparent [&_input]:focus:bg-white [&_input]:focus:border-zinc-300 [&_input]:py-2 [&_input]:text-[13px]"
              />
            </div>
          )}

          <Link
            to="/search"
            aria-label="Search images"
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-zinc-700 hover:bg-zinc-100 transition-colors shrink-0"
          >
            <Search className="w-[17px] h-[17px]" />
          </Link>

          <Link
            to="/settings"
            aria-label="Profile and settings"
            title="Settings"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors shrink-0 ${
              location.pathname === '/settings'
                ? 'bg-zinc-950 text-white'
                : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
            }`}
          >
            <Settings className="w-[17px] h-[17px]" />
          </Link>
        </div>
      </div>
    </header>
  );
};
