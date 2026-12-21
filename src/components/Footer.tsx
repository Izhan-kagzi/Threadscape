import React from 'react';
import { Link } from 'react-router-dom';
import { usePixora } from '../context/PixoraContext';

export const Footer: React.FC = () => {
  const { setImporterOpen, setAIAssistantOpen } = usePixora();

  return (
    <footer className="mt-20 border-t border-zinc-200/80 bg-white">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-12">
          <div className="max-w-sm space-y-3">
            <Link
              to="/"
              className="font-display text-2xl font-semibold tracking-tight text-zinc-950"
            >
              Threadscape
            </Link>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Modern men&rsquo;s visual discovery across kurta pajama, pathani, shawl, jodhpuri, open jodhpuri, sherwani, blazer, double breasted blazer, stitched pant shirt, handwork, shacket, and indo-western.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-10 text-sm">
            <div className="space-y-2.5">
              <div className="font-semibold text-zinc-950">Discover</div>
              <ul className="space-y-2 text-zinc-600">
                <li><Link to="/" className="hover:text-zinc-950 transition-colors">Home Feed</Link></li>
                <li><Link to="/explore" className="hover:text-zinc-950 transition-colors">Explore</Link></li>
                <li><Link to="/search" className="hover:text-zinc-950 transition-colors">Search &amp; Filters</Link></li>
                <li><Link to="/ai-discovery" className="hover:text-zinc-950 transition-colors">AI Discovery</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-semibold text-zinc-950">Library</div>
              <ul className="space-y-2 text-zinc-600">
                <li><Link to="/wishlist" className="hover:text-zinc-950 transition-colors">Wishlist</Link></li>
                <li><Link to="/collections" className="hover:text-zinc-950 transition-colors">Collections</Link></li>
                <li><Link to="/settings" className="hover:text-zinc-950 transition-colors">Preferences</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-semibold text-zinc-950">Company</div>
              <ul className="space-y-2 text-zinc-600">
                <li><Link to="/about" className="hover:text-zinc-950 transition-colors">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-zinc-950 transition-colors">Contact Us</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-semibold text-zinc-950">Tools</div>
              <ul className="space-y-2 text-zinc-600">
                <li>
                  <button
                    type="button"
                    onClick={() => setAIAssistantOpen(true)}
                    className="hover:text-zinc-950 transition-colors"
                  >
                    Threadscape AI Assistant
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setImporterOpen(true)}
                    className="hover:text-zinc-950 transition-colors"
                  >
                    Pin Link Helper
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-zinc-500">
          <span>&copy; 2026 Threadscape. Designed & Developed by Izhan Kagzi.</span>
          <span>Kurta Pajama · Pathani · Jodhpuri · Sherwani · Blazer · Shacket · Indo-Western</span>
        </div>
      </div>
    </footer>
  );
};
