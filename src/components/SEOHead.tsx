import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const DEFAULT_OG_IMAGE = '/src/assets/images/threadscape_og_cover_1797790773312.jpg';

const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Threadscape — Men\'s Ethnic & Tailored Visual Discovery',
    description:
      'Discover men\'s looks across kurta pajama, pathani, shawl, jodhpuri, open jodhpuri, sherwani, blazer, double breasted blazer, stitched pant shirt, handwork, shacket, and indo-western.',
  },
  '/explore': {
    title: 'Explore Men\'s Ethnic & Tailored Styles — Threadscape',
    description:
      'Browse trending men\'s sherwanis, kurta pajama sets, pathani suits, jodhpuri bandhgalas, double breasted blazers, handwork jackets, shackets, and indo-western edits.',
  },
  '/search': {
    title: 'Search Men\'s Styles & Tailoring — Threadscape',
    description:
      'Search instantly across kurta pajama, pathani, shawl, jodhpuri, sherwani, blazer, stitched pant shirt, handwork, shacket, and indo-western looks.',
  },
  '/ai-discovery': {
    title: 'Threadscape AI Discovery — Men\'s Outfit Finder',
    description:
      'Describe your garment, color, or occasion and let Threadscape AI surface tailored men\'s ethnic and formal looks.',
  },
  '/wishlist': {
    title: 'Saved Wishlist — Threadscape',
    description:
      'Review, filter, and organize every saved men\'s outfit and imported reference stored privately in your local Threadscape wishlist.',
  },
  '/collections': {
    title: 'Curated Collections & Lookbooks — Threadscape',
    description:
      'Organize kurta pajama, sherwani, jodhpuri, blazer, shawl, shacket, and indo-western references into focused lookbooks on Threadscape.',
  },
  '/about': {
    title: 'About Us — Threadscape',
    description:
      'Learn how Threadscape curates strictly men\'s ethnic and tailored inspiration across 12 essential categories with AI-assisted discovery.',
  },
  '/contact': {
    title: 'Contact Us — Threadscape',
    description:
      'Send style suggestions, collection requests, feedback, or collaboration inquiries directly to the Threadscape team.',
  },
  '/settings': {
    title: 'Preferences & Library Settings — Threadscape',
    description:
      'Customize feed density, preferred men\'s categories, search history, and local library backups in your Threadscape preferences.',
  },
};

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setJsonLd(id: string, data: Record<string, unknown> | null) {
  const existing = document.getElementById(id);
  if (!data) {
    existing?.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = id;
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(script);
}

interface SEOHeadProps {
  title?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | null;
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  image,
  imageAlt,
  type = 'website',
  jsonLd = null,
}) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const baseMeta = ROUTE_META[pathname] ?? ROUTE_META['/'];
    const finalTitle = title ?? baseMeta.title;
    const finalDescription = description ?? baseMeta.description;
    const canonicalUrl = `${window.location.origin}${pathname}`;
    const rawImage = image ?? DEFAULT_OG_IMAGE;
    const absoluteImage = rawImage.startsWith('http')
      ? rawImage
      : `${window.location.origin}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`;

    document.title = finalTitle;

    setMetaTag('name', 'description', finalDescription);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:site_name', 'Threadscape');
    setMetaTag('property', 'og:title', finalTitle);
    setMetaTag('property', 'og:description', finalDescription);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', absoluteImage);
    setMetaTag(
      'property',
      'og:image:alt',
      imageAlt ?? 'Threadscape curated visual moodboard preview'
    );

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', finalTitle);
    setMetaTag('name', 'twitter:description', finalDescription);
    setMetaTag('name', 'twitter:image', absoluteImage);

    setCanonical(canonicalUrl);
    setJsonLd('threadscape-route-jsonld', jsonLd);

    return () => {
      if (jsonLd) {
        setJsonLd('threadscape-route-jsonld', null);
      }
    };
  }, [pathname, title, description, image, imageAlt, type, jsonLd]);

  return null;
};
