import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type ProviderKey = 'unsplash' | 'pexels' | 'pixabay' | 'wikimedia';
type ImageCategory =
  | 'Kurta Pajama'
  | 'Pathani'
  | 'Shawl'
  | 'Jodhpuri'
  | 'Open Jodhpuri'
  | 'Sherwani'
  | 'Blazer'
  | 'Double Breasted Blazer'
  | 'Stitched Pant Shirt'
  | 'Handwork'
  | 'Shacket'
  | 'Indo-Western';
type ImageColor = 'Black' | 'White' | 'Blue' | 'Red' | 'Green' | 'Beige' | 'Multicolor';
type ImageOrientation = 'Portrait' | 'Landscape' | 'Square';
type ImageStyle = 'Minimal' | 'Aesthetic' | 'Modern' | 'Luxury' | 'Vintage' | 'Abstract';

interface NormalizedImage {
  id: string;
  title: string;
  description: string;
  image: string;
  category: ImageCategory;
  tags: string[];
  color: ImageColor;
  orientation: ImageOrientation;
  style: ImageStyle;
  creator: string;
  source: string;
  provider: 'Unsplash' | 'Pexels' | 'Pixabay' | 'Wikimedia';
  popularity: number;
  addedAt: string;
  aspectClass: string;
  motif: 'fashion-silhouette';
  palette: [string, string, string, string];
  externalUrl?: string;
  dimensions?: string;
}

const VALID_CATEGORIES = new Set<ImageCategory>([
  'Kurta Pajama',
  'Pathani',
  'Shawl',
  'Jodhpuri',
  'Open Jodhpuri',
  'Sherwani',
  'Blazer',
  'Double Breasted Blazer',
  'Stitched Pant Shirt',
  'Handwork',
  'Shacket',
  'Indo-Western',
]);

const CATEGORY_QUERY_MAP: Record<ImageCategory, string> = {
  'Kurta Pajama': 'indian man kurta pajama menswear portrait',
  Pathani: 'man pathani suit kurta menswear black',
  Shawl: 'man wearing wool pashmina shawl kurta menswear',
  Jodhpuri: 'indian man jodhpuri bandhgala suit menswear',
  'Open Jodhpuri': 'indian man nehru jacket open bandhgala kurta menswear',
  Sherwani: 'indian groom sherwani menswear portrait',
  Blazer: 'man tailored single breasted blazer suit menswear',
  'Double Breasted Blazer': 'man double breasted blazer suit tailored menswear',
  'Stitched Pant Shirt': 'man tailored formal dress shirt trousers menswear',
  Handwork: 'man embroidered sherwani bandhgala zardozi menswear',
  Shacket: 'man casual shacket overshirt jacket menswear',
  'Indo-Western': 'indian man indo western jacket suit menswear',
};

const CATEGORY_RELEVANCE_RE: Record<ImageCategory, RegExp> = {
  'Kurta Pajama': /\b(kurta|pajama|pyjama|ethnic|traditional|indian)\b/i,
  Pathani: /\b(pathani|kurta|salwar|thawb|tunic|kameez)\b/i,
  Shawl: /\b(shawl|scarf|stole|pashmina|wrap|drape|kani)\b/i,
  Jodhpuri: /\b(jodhpuri|bandhgala|sherwani|nehru|embroidered|ornate|traditional|indian)\b/i,
  'Open Jodhpuri': /\b(jodhpuri|bandhgala|nehru|vest|waistcoat|kurta|traditional|embellished|indian)\b/i,
  Sherwani: /\b(sherwani|groom|traditional|indian|achkan|embroidered|ornate)\b/i,
  Blazer: /\b(blazer|suit jacket|tailored|sport coat)\b/i,
  'Double Breasted Blazer': /\b(double[- ]breasted|pinstripe|suit jacket|blazer|tailored)\b/i,
  'Stitched Pant Shirt': /\b(dress shirt|shirt and|trousers|dress pants|suspenders|formal shirt|button[- ]down|poplin)\b/i,
  Handwork: /\b(embroidered|embroidery|zardozi|ornate|sherwani|bandhgala|traditional|embellished|indo[- ]western)\b/i,
  Shacket: /\b(shacket|overshirt|flannel|checkered jacket|field jacket|utility jacket|shirt jacket)\b/i,
  'Indo-Western': /\b(indo[- ]western|embellished|embroidered|ornate|traditional|sherwani|bandhgala|indian)\b/i,
};

const BLOCKED_NON_MENS_RE =
  /\b(woman|women|womens|woman's|female|females|girl|girls|girlfriend|lady|ladies|gal|bride|bridal|bridesmaid|bridesmaids|wife|sister|sisters|mother|mom|daughter|miss|mrs|ms|she|her|hers|feminine|maternity|pregnant|gown|gowns|sundress|dresses|dress(?!\s+(?:shirt|shirts|shoe|shoes|pants|trouser|trousers|suit|suits|coat|coats|watch|socks|belt|collar))|skirt|skirts|blouse|blouses|saree|sarees|sari|saris|lehenga|lehengas|anarkali|anarkalis|kurti|kurtis|dupatta|dupattas|choli|ghagra|sharara|gharara|hijab|abaya|burqa|niqab|bikini|lingerie|corset|heels|stiletto|handbag|purse|lipstick|makeup|eyeshadow|mascara|manicure|bangles|payal|couple|couples|newlywed|newlyweds|husband and wife|man and woman|woman and man|bride and groom|groom and bride|wedding couple|holding hands|romantic couple|kissing|fiancee|engagement couple|two people|friends laughing|mother and son|father and daughter|sister and brother|models posing together)\b/i;

function isMensOnlyContent(parts: Array<string | null | undefined>): boolean {
  const combined = parts.filter(Boolean).join(' ').replace(/[-_/]+/g, ' ');
  if (!combined.trim()) return true;
  return !BLOCKED_NON_MENS_RE.test(combined);
}

function enforceMenswearQuery(query: string): string {
  const cleaned = query.trim();
  if (!cleaned) return 'indian man kurta sherwani blazer menswear';
  if (/\b(men|man|mens|menswear|male|groom|gentleman|boy)\b/i.test(cleaned)) {
    return cleaned;
  }
  return `${cleaned} men menswear`;
}

const PALETTE_BY_COLOR: Record<ImageColor, [string, string, string, string]> = {
  Black: ['#2B2D31', '#181A1E', '#52555C', '#0A0B0D'],
  White: ['#F5F5F3', '#D9D9D5', '#8C8E91', '#262729'],
  Blue: ['#E3ECF8', '#7599D1', '#1E40AF', '#0E1B3D'],
  Red: ['#F5E8E6', '#C94B40', '#8F1F18', '#2C1210'],
  Green: ['#E4EDE7', '#678F72', '#2B593B', '#122619'],
  Beige: ['#EFEAE1', '#CBB99F', '#8E785D', '#2D2721'],
  Multicolor: ['#F3EFE6', '#1E40AF', '#C82838', '#2E6F4E'],
};

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 80;
const responseCache = new Map<string, { expiresAt: number; payload: { provider: string; configured: boolean; items: NormalizedImage[]; message?: string } }>();

function getCached(key: string) {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry.payload;
}

function setCached(
  key: string,
  payload: { provider: string; configured: boolean; items: NormalizedImage[]; message?: string }
) {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, payload });
}

function stripHtml(raw: string): string {
  return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function sanitizeQuery(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

function sanitizeCategory(raw: unknown): ImageCategory {
  if (typeof raw === 'string' && VALID_CATEGORIES.has(raw as ImageCategory)) {
    return raw as ImageCategory;
  }
  return 'Kurta Pajama';
}

function sanitizePositiveInt(raw: unknown, fallback: number, min: number, max: number): number {
  const num = Number.parseInt(typeof raw === 'string' ? raw : '', 10);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function safeHttpsUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

function inferOrientation(w = 4, h = 5): ImageOrientation {
  const ratio = w / Math.max(h, 1);
  if (ratio > 1.15) return 'Landscape';
  if (ratio < 0.85) return 'Portrait';
  return 'Square';
}

function inferAspectClass(orientation: ImageOrientation): string {
  if (orientation === 'Landscape') return 'aspect-[4/3]';
  if (orientation === 'Square') return 'aspect-square';
  return 'aspect-[3/4]';
}

function inferColorFromText(text: string): ImageColor {
  const lower = text.toLowerCase();
  if (lower.includes('black') || lower.includes('noir') || lower.includes('dark')) return 'Black';
  if (lower.includes('blue') || lower.includes('navy') || lower.includes('cobalt')) return 'Blue';
  if (lower.includes('red') || lower.includes('crimson') || lower.includes('maroon')) return 'Red';
  if (lower.includes('green') || lower.includes('emerald') || lower.includes('sage')) return 'Green';
  if (lower.includes('beige') || lower.includes('gold') || lower.includes('cream') || lower.includes('ivory')) return 'Beige';
  if (lower.includes('white') || lower.includes('silver')) return 'White';
  return 'Multicolor';
}

function inferStyleFromCategory(cat: ImageCategory): ImageStyle {
  switch (cat) {
    case 'Sherwani':
    case 'Handwork':
    case 'Double Breasted Blazer':
      return 'Luxury';
    case 'Jodhpuri':
    case 'Shawl':
    case 'Pathani':
      return 'Vintage';
    case 'Blazer':
    case 'Stitched Pant Shirt':
    case 'Open Jodhpuri':
      return 'Modern';
    case 'Indo-Western':
    case 'Shacket':
      return 'Aesthetic';
    default:
      return 'Minimal';
  }
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchUnsplash(
  query: string,
  category: ImageCategory,
  page: number,
  perPage: number
): Promise<{ configured: boolean; items: NormalizedImage[]; message?: string }> {
  const key = process.env.UNSPLASH_ACCESS_KEY?.trim();
  if (!key) {
    return {
      configured: false,
      items: [],
      message: 'Unsplash server key is not configured. Add UNSPLASH_ACCESS_KEY in Settings -> Secrets to enable live Unsplash discovery.',
    };
  }

  const fetchCount = Math.min(30, perPage * 2);
  const endpoint = new URL('https://api.unsplash.com/search/photos');
  endpoint.searchParams.set('query', enforceMenswearQuery(query));
  endpoint.searchParams.set('page', String(page));
  endpoint.searchParams.set('per_page', String(fetchCount));
  endpoint.searchParams.set('content_filter', 'high');

  const res = await fetchWithTimeout(endpoint.toString(), {
    headers: {
      Authorization: `Client-ID ${key}`,
      'Accept-Version': 'v1',
    },
  });

  if (!res.ok) {
    return { configured: true, items: [], message: 'Unsplash returned an error response.' };
  }

  const data = (await res.json()) as {
    results?: Array<{
      id?: string;
      slug?: string | null;
      alt_description?: string | null;
      description?: string | null;
      width?: number;
      height?: number;
      urls?: { regular?: string; small?: string };
      links?: { html?: string };
      user?: { name?: string };
      likes?: number;
      created_at?: string;
      tags?: Array<{ title?: string }>;
    }>;
  };

  const today = new Date().toISOString().slice(0, 10);
  const style = inferStyleFromCategory(category);
  const items: NormalizedImage[] = [];

  for (const row of data.results ?? []) {
    if (items.length >= perPage) break;
    const imgUrl = safeHttpsUrl(row.urls?.regular ?? row.urls?.small);
    if (!row.id || !imgUrl) continue;

    const cleanAlt = stripHtml(row.alt_description || '');
    const cleanDesc = stripHtml(row.description || '');
    const tagTitles = Array.isArray(row.tags)
      ? row.tags.map((t) => stripHtml(t.title || '')).filter(Boolean)
      : [];
    const linkSlug = row.links?.html ? row.links.html.split('/').pop() || '' : '';

    // Strictly reject any image mentioning women, girls, womenswear, or couples
    const combinedText = `${cleanAlt} ${cleanDesc} ${row.slug || ''} ${linkSlug} ${tagTitles.join(' ')}`;
    if (!isMensOnlyContent([cleanAlt, cleanDesc, row.slug, linkSlug, ...tagTitles])) {
      continue;
    }

    // Require positive male identity or dedicated menswear garment signal
    const positiveSignal = /\b(man|men|mens|menswear|male|groom|gentleman|guy|boy|sherwani|kurta|jodhpuri|bandhgala|pathani|tuxedo)\b/i;
    if (!positiveSignal.test(combinedText)) {
      continue;
    }

    // Require category-specific garment relevance so random sweaters/phones/pools never appear
    if (!CATEGORY_RELEVANCE_RE[category].test(combinedText)) {
      continue;
    }

    const rawTitle = cleanAlt || cleanDesc || `${category} Reference`;
    const title = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1, 68);
    const hasPromoNoise = /instagram|ig\s*accnt|check my ig|follow me|telegram|http|@|www\.|mention me/i.test(cleanDesc);
    const description =
      (!hasPromoNoise && cleanDesc) ||
      (cleanAlt ? cleanAlt.charAt(0).toUpperCase() + cleanAlt.slice(1) : '') ||
      `Automatically discovered men's ${category.toLowerCase()} photography via Unsplash.`;
    const orientation = inferOrientation(row.width, row.height);
    const color = inferColorFromText(`${title} ${description}`);

    const rawLink = safeHttpsUrl(row.links?.html);
    let attributedLink: string | undefined = rawLink;
    if (rawLink) {
      const linkObj = new URL(rawLink);
      linkObj.searchParams.set('utm_source', 'threadscape');
      linkObj.searchParams.set('utm_medium', 'referral');
      attributedLink = linkObj.toString();
    }

    items.push({
      id: `unsplash-${row.id}`,
      title,
      description: description.slice(0, 220),
      image: imgUrl,
      category,
      tags: Array.from(
        new Set([category.toLowerCase(), 'menswear', style.toLowerCase(), color.toLowerCase(), 'unsplash', ...tagTitles.slice(0, 3)])
      ),
      color,
      orientation,
      style,
      creator: stripHtml(row.user?.name || 'Unsplash Photographer').slice(0, 48),
      source: 'Unsplash',
      provider: 'Unsplash',
      popularity: Math.min(99, 82 + Math.round((row.likes ?? 0) / 100)),
      addedAt: typeof row.created_at === 'string' ? row.created_at.slice(0, 10) : today,
      aspectClass: inferAspectClass(orientation),
      motif: 'fashion-silhouette',
      palette: PALETTE_BY_COLOR[color],
      externalUrl: attributedLink,
      dimensions: row.width && row.height ? `${row.width} × ${row.height}` : undefined,
    });
  }

  return { configured: true, items };
}

async function fetchPexels(
  query: string,
  category: ImageCategory,
  page: number,
  perPage: number
): Promise<{ configured: boolean; items: NormalizedImage[]; message?: string }> {
  const key = process.env.PEXELS_API_KEY?.trim();
  if (!key) {
    return {
      configured: false,
      items: [],
      message: 'Pexels server key is not configured. Add PEXELS_API_KEY in Settings -> Secrets to enable live Pexels discovery.',
    };
  }

  const fetchCount = Math.min(30, perPage * 2);
  const endpoint = new URL('https://api.pexels.com/v1/search');
  endpoint.searchParams.set('query', enforceMenswearQuery(query));
  endpoint.searchParams.set('page', String(page));
  endpoint.searchParams.set('per_page', String(fetchCount));

  const res = await fetchWithTimeout(endpoint.toString(), {
    headers: {
      Authorization: key,
    },
  });

  if (!res.ok) {
    return { configured: true, items: [], message: 'Pexels returned an error response.' };
  }

  const data = (await res.json()) as {
    photos?: Array<{
      id?: number;
      alt?: string;
      width?: number;
      height?: number;
      photographer?: string;
      url?: string;
      src?: { large?: string; medium?: string };
    }>;
  };

  const today = new Date().toISOString().slice(0, 10);
  const style = inferStyleFromCategory(category);
  const items: NormalizedImage[] = [];

  for (const row of data.photos ?? []) {
    if (items.length >= perPage) break;
    const imgUrl = safeHttpsUrl(row.src?.large ?? row.src?.medium);
    if (!row.id || !imgUrl) continue;

    const cleanAlt = stripHtml(row.alt || '');
    if (!isMensOnlyContent([cleanAlt, row.url])) continue;

    const title = (cleanAlt || `${category} Menswear Reference`).slice(0, 68);
    const orientation = inferOrientation(row.width, row.height);
    const color = inferColorFromText(title);

    items.push({
      id: `pexels-${row.id}`,
      title,
      description: cleanAlt || `Automatically discovered men's ${category.toLowerCase()} photography via Pexels.`,
      image: imgUrl,
      category,
      tags: [category.toLowerCase(), 'menswear', style.toLowerCase(), color.toLowerCase(), 'pexels'],
      color,
      orientation,
      style,
      creator: stripHtml(row.photographer || 'Pexels Photographer').slice(0, 48),
      source: 'Pexels',
      provider: 'Pexels',
      popularity: 83 + (row.id % 14),
      addedAt: today,
      aspectClass: inferAspectClass(orientation),
      motif: 'fashion-silhouette',
      palette: PALETTE_BY_COLOR[color],
      externalUrl: safeHttpsUrl(row.url),
      dimensions: row.width && row.height ? `${row.width} × ${row.height}` : undefined,
    });
  }

  return { configured: true, items };
}

async function fetchPixabay(
  query: string,
  category: ImageCategory,
  page: number,
  perPage: number
): Promise<{ configured: boolean; items: NormalizedImage[]; message?: string }> {
  const key = process.env.PIXABAY_API_KEY?.trim();
  if (!key) {
    return {
      configured: false,
      items: [],
      message: 'Pixabay server key is not configured. Add PIXABAY_API_KEY in Settings -> Secrets to enable live Pixabay discovery.',
    };
  }

  const fetchCount = Math.min(30, Math.max(3, perPage * 2));
  const endpoint = new URL('https://pixabay.com/api/');
  endpoint.searchParams.set('key', key);
  endpoint.searchParams.set('q', enforceMenswearQuery(query));
  endpoint.searchParams.set('image_type', 'photo');
  endpoint.searchParams.set('safesearch', 'true');
  endpoint.searchParams.set('page', String(page));
  endpoint.searchParams.set('per_page', String(fetchCount));

  const res = await fetchWithTimeout(endpoint.toString());
  if (!res.ok) {
    return { configured: true, items: [], message: 'Pixabay returned an error response.' };
  }

  const data = (await res.json()) as {
    hits?: Array<{
      id?: number;
      tags?: string;
      user?: string;
      pageURL?: string;
      webformatURL?: string;
      largeImageURL?: string;
      imageWidth?: number;
      imageHeight?: number;
      likes?: number;
    }>;
  };

  const today = new Date().toISOString().slice(0, 10);
  const style = inferStyleFromCategory(category);
  const items: NormalizedImage[] = [];

  for (const row of data.hits ?? []) {
    if (items.length >= perPage) break;
    const imgUrl = safeHttpsUrl(row.largeImageURL ?? row.webformatURL);
    if (!row.id || !imgUrl) continue;

    const rawTags = typeof row.tags === 'string'
      ? row.tags.split(',').map((t) => stripHtml(t).toLowerCase()).filter(Boolean)
      : [];

    if (!isMensOnlyContent([row.tags, row.pageURL])) continue;

    const title = rawTags.length > 0
      ? rawTags.slice(0, 3).map((t) => t.charAt(0).toUpperCase() + t.slice(1)).join(' · ')
      : `${category} Reference`;
    const orientation = inferOrientation(row.imageWidth, row.imageHeight);
    const color = inferColorFromText(`${title} ${rawTags.join(' ')}`);

    items.push({
      id: `pixabay-${row.id}`,
      title: title.slice(0, 68),
      description: `Automatically discovered men's ${category.toLowerCase()} photography via Pixabay.`,
      image: imgUrl,
      category,
      tags: Array.from(new Set([category.toLowerCase(), 'menswear', style.toLowerCase(), color.toLowerCase(), 'pixabay', ...rawTags.slice(0, 5)])),
      color,
      orientation,
      style,
      creator: stripHtml(row.user || 'Pixabay Contributor').slice(0, 48),
      source: 'Pixabay',
      provider: 'Pixabay',
      popularity: Math.min(99, 80 + Math.round((row.likes ?? 0) / 50)),
      addedAt: today,
      aspectClass: inferAspectClass(orientation),
      motif: 'fashion-silhouette',
      palette: PALETTE_BY_COLOR[color],
      externalUrl: safeHttpsUrl(row.pageURL),
      dimensions: row.imageWidth && row.imageHeight ? `${row.imageWidth} × ${row.imageHeight}` : undefined,
    });
  }

  return { configured: true, items };
}

async function fetchWikimedia(
  query: string,
  category: ImageCategory,
  page: number,
  perPage: number
): Promise<{ configured: boolean; items: NormalizedImage[]; message?: string }> {
  const fetchCount = Math.min(30, perPage * 2);
  const offset = (page - 1) * perPage;
  const endpoint = new URL('https://commons.wikimedia.org/w/api.php');
  endpoint.searchParams.set('action', 'query');
  endpoint.searchParams.set('format', 'json');
  endpoint.searchParams.set('generator', 'search');
  endpoint.searchParams.set('gsrnamespace', '6');
  endpoint.searchParams.set('gsrsearch', `${enforceMenswearQuery(query)} filetype:bitmap`);
  endpoint.searchParams.set('gsrlimit', String(fetchCount));
  endpoint.searchParams.set('gsroffset', String(offset));
  endpoint.searchParams.set('prop', 'imageinfo');
  endpoint.searchParams.set('iiprop', 'url|size|extmetadata');
  endpoint.searchParams.set('iiurlwidth', '800');

  const res = await fetchWithTimeout(endpoint.toString(), {
    headers: { 'User-Agent': 'ThreadscapeDiscovery/1.0' },
  });
  if (!res.ok) {
    return { configured: true, items: [], message: 'Wikimedia Commons returned an error response.' };
  }

  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          pageid: number;
          title: string;
          imageinfo?: Array<{
            thumburl?: string;
            url?: string;
            width?: number;
            height?: number;
            descriptionurl?: string;
            extmetadata?: {
              Artist?: { value?: string };
              ImageDescription?: { value?: string };
              LicenseShortName?: { value?: string };
            };
          }>;
        }
      >;
    };
  };

  const today = new Date().toISOString().slice(0, 10);
  const style = inferStyleFromCategory(category);
  const pages = Object.values(data.query?.pages ?? {});
  const items: NormalizedImage[] = [];

  for (const row of pages) {
    if (items.length >= perPage) break;
    const info = row.imageinfo?.[0];
    const imgUrl = safeHttpsUrl(info?.thumburl ?? info?.url);
    if (!imgUrl || /\.(svg|tif|tiff|pdf)$/i.test(imgUrl)) continue;

    const cleanTitle = row.title
      .replace(/^File:/i, '')
      .replace(/\.[a-zA-Z0-9]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim()
      .slice(0, 68);
    const rawDesc = stripHtml(info?.extmetadata?.ImageDescription?.value || '');
    if (!isMensOnlyContent([cleanTitle, rawDesc, info?.descriptionurl])) continue;

    const creator = stripHtml(info?.extmetadata?.Artist?.value || '').slice(0, 48) || 'Wikimedia Contributor';
    const license = stripHtml(info?.extmetadata?.LicenseShortName?.value || 'CC');
    const orientation = inferOrientation(info?.width, info?.height);
    const color = inferColorFromText(`${cleanTitle} ${rawDesc}`);

    items.push({
      id: `wiki-${row.pageid}`,
      title: cleanTitle || `${category} Reference`,
      description:
        rawDesc.slice(0, 220) ||
        `Automatically discovered men's ${category.toLowerCase()} visual reference from Wikimedia Commons (${license}).`,
      image: imgUrl,
      category,
      tags: [category.toLowerCase(), 'menswear', style.toLowerCase(), color.toLowerCase(), 'wikimedia'],
      color,
      orientation,
      style,
      creator,
      source: 'Wikimedia Commons',
      provider: 'Wikimedia',
      popularity: 82 + (row.pageid % 15),
      addedAt: today,
      aspectClass: inferAspectClass(orientation),
      motif: 'fashion-silhouette',
      palette: PALETTE_BY_COLOR[color],
      externalUrl: safeHttpsUrl(info?.descriptionurl ?? info?.url),
      dimensions: info?.width && info?.height ? `${info.width} × ${info.height}` : undefined,
    });
  }

  return { configured: true, items };
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Report provider availability as booleans only (never exposes key values)
  app.get('/api/discovery/status', (_req: Request, res: Response) => {
    res.json({
      wikimedia: true,
      unsplash: Boolean(process.env.UNSPLASH_ACCESS_KEY?.trim()),
      pexels: Boolean(process.env.PEXELS_API_KEY?.trim()),
      pixabay: Boolean(process.env.PIXABAY_API_KEY?.trim()),
    });
  });

  // Strict allowlisted proxy endpoints for supported image providers
  app.get('/api/discovery/:provider', async (req: Request, res: Response) => {
    const providerParam = String(req.params.provider ?? '').toLowerCase();
    const allowed: ProviderKey[] = ['unsplash', 'pexels', 'pixabay', 'wikimedia'];
    if (!allowed.includes(providerParam as ProviderKey)) {
      res.status(400).json({ error: 'Unsupported provider.' });
      return;
    }

    const provider = providerParam as ProviderKey;
    const category = sanitizeCategory(req.query.category);
    const customQuery = sanitizeQuery(req.query.q);
    const query = enforceMenswearQuery(customQuery || CATEGORY_QUERY_MAP[category]);
    const page = sanitizePositiveInt(req.query.page, 1, 1, 20);
    const perPage = sanitizePositiveInt(req.query.per_page, 10, 1, 24);

    const cacheKey = `${provider}::${category}::${query.toLowerCase()}::${page}::${perPage}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    try {
      let result: { configured: boolean; items: NormalizedImage[]; message?: string };
      if (provider === 'unsplash') {
        result = await fetchUnsplash(query, category, page, perPage);
      } else if (provider === 'pexels') {
        result = await fetchPexels(query, category, page, perPage);
      } else if (provider === 'pixabay') {
        result = await fetchPixabay(query, category, page, perPage);
      } else {
        result = await fetchWikimedia(query, category, page, perPage);
      }

      const payload = { provider, ...result };
      if (result.configured) {
        setCached(cacheKey, payload);
      }
      res.json(payload);
    } catch {
      res.status(502).json({
        provider,
        configured: true,
        items: [],
        message: `Unable to reach ${provider} right now. Showing curated fallback results.`,
      });
    }
  });

  // Never fall through unknown API routes to SPA HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Threadscape server listening on http://localhost:${port}`);
  });
}

void createApp();
