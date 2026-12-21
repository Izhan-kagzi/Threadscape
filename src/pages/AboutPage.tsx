import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FILTER_CATEGORIES } from '../data/collections';

const PRINCIPLES = [
  {
    icon: Layers,
    title: 'Curated Around 12 Essentials',
    description:
      'Every silhouette stays focused on men\'s ethnic and tailored staples — from handloom kurta pajama sets and pathanis to double breasted blazers and indo-western drapes.',
  },
  {
    icon: Sparkles,
    title: 'Guided Discovery & AI Notes',
    description:
      'Search naturally by color, occasion, or garment cut. Per-image Threadscape AI notes break down palette harmony, styling mood, and complementary pairings.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by Default',
    description:
      'Wishlists, custom lookbooks, recent searches, and preferences live right in your browser with full JSON export whenever you want a backup.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-20 space-y-20">
      {/* Editorial Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="text-xs font-medium tracking-wide text-zinc-500">
            About Threadscape
          </div>
          <h1 className="font-display text-[clamp(2.35rem,4vw,3.6rem)] font-medium text-zinc-950 leading-[1.06] tracking-tight">
            A quieter, sharper place to discover men&rsquo;s style
          </h1>
          <p className="text-[15.5px] text-zinc-600 leading-relaxed max-w-xl">
            Threadscape was built to make finding menswear inspiration effortless. Instead of sorting through cluttered feeds and off-topic results, every gallery view focuses exclusively on timeless ethnic wear and structured tailoring.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-zinc-950 text-white hover:bg-zinc-800 transition-colors"
            >
              <Compass className="w-4 h-4" />
              <span>Explore Lookbook</span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium border border-zinc-300 text-zinc-900 hover:bg-zinc-100 transition-colors"
            >
              <span>Get in touch</span>
              <ArrowRight className="w-4 h-4 text-zinc-500" />
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 grid grid-cols-2 gap-4"
        >
          <div className="rounded-[20px] overflow-hidden bg-zinc-200 aspect-[3/4]">
            <img
              src="/src/assets/images/mens_sherwani_1797833549152.jpg"
              alt="Champagne gold zardozi men's sherwani"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="rounded-[20px] overflow-hidden bg-zinc-200 aspect-[3/4] mt-8">
            <img
              src="/src/assets/images/mens_jodhpuri_1797833549583.jpg"
              alt="Midnight navy men's Jodhpuri bandhgala suit"
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>
      </section>

      {/* Clean unboxed stat strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8 border-y border-zinc-200/80">
        <div>
          <div className="font-mono text-3xl font-medium text-zinc-950 tabular-nums">12</div>
          <div className="text-xs text-zinc-500 mt-1">Dedicated men&rsquo;s categories</div>
        </div>
        <div>
          <div className="font-mono text-3xl font-medium text-zinc-950 tabular-nums">100%</div>
          <div className="text-xs text-zinc-500 mt-1">Strictly menswear curated</div>
        </div>
        <div>
          <div className="font-mono text-3xl font-medium text-zinc-950 tabular-nums">Live</div>
          <div className="text-xs text-zinc-500 mt-1">Multi-source photo discovery</div>
        </div>
        <div>
          <div className="font-mono text-3xl font-medium text-zinc-950 tabular-nums">Local</div>
          <div className="text-xs text-zinc-500 mt-1">Private browser lookbooks</div>
        </div>
      </section>

      {/* Principles */}
      <section className="space-y-8">
        <div className="max-w-xl space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-zinc-950">
            Built for clarity and craft
          </h2>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Designed like a quiet print monograph rather than a noisy social feed.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {PRINCIPLES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="space-y-3 pt-5 border-t border-zinc-200/80">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-900 inline-flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-zinc-950">{title}</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What we curate — 12 category index */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-zinc-950">
              What we curate
            </h2>
            <p className="text-sm text-zinc-600">
              Explore every men&rsquo;s silhouette directly from the index below.
            </p>
          </div>
          <Link
            to="/search"
            className="text-xs font-semibold text-[#1E40AF] hover:underline whitespace-nowrap"
          >
            Open full search →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {FILTER_CATEGORIES.map((category, idx) => (
            <Link
              key={category}
              to={`/search?category=${encodeURIComponent(category)}`}
              className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white border border-zinc-200/80 hover:border-zinc-950 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-[11px] text-zinc-400 tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-sm font-medium text-zinc-900 truncate group-hover:text-zinc-950">
                  {category}
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="rounded-3xl bg-zinc-950 text-white p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight">
            Have a style suggestion or feedback?
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Tell us what fabrics, silhouettes, or curated edits you would like to see featured next on Threadscape.
          </p>
        </div>
        <Link
          to="/contact"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-white text-zinc-950 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0"
        >
          <span>Contact us</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </main>
  );
};
