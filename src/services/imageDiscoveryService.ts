import { ImageCategory, ImageColor, ImageOrientation, ImageProvider, ImageStyle, PixoraImage } from '../types';

export interface ProviderDescriptor {
  id: 'All' | Exclude<ImageProvider, 'Pinterest'>;
  name: string;
  mode: 'built-in' | 'public-api' | 'server-proxy';
  note: string;
  docsUrl?: string;
}

export interface ProviderStatusMap {
  wikimedia: boolean;
  unsplash: boolean;
  pexels: boolean;
  pixabay: boolean;
}

export const PROVIDER_DESCRIPTORS: ProviderDescriptor[] = [
  {
    id: 'Unsplash',
    name: 'Unsplash',
    mode: 'server-proxy',
    note: 'Live high-resolution photography fetched through the server proxy with full photographer attribution.',
    docsUrl: 'https://unsplash.com/developers',
  },
  {
    id: 'All',
    name: 'All Sources',
    mode: 'built-in',
    note: 'Aggregates Unsplash, curated originals, and all connected live photography providers automatically.',
  },
  {
    id: 'Wikimedia',
    name: 'Wikimedia Commons',
    mode: 'public-api',
    note: 'Live public photography fetched through the backend proxy with full attribution.',
    docsUrl: 'https://commons.wikimedia.org/wiki/Commons:API',
  },
  {
    id: 'Curated',
    name: 'Curated Catalog',
    mode: 'built-in',
    note: 'High-craft editorial photography and art plates available instantaneously offline.',
  },
  {
    id: 'Pexels',
    name: 'Pexels',
    mode: 'server-proxy',
    note: 'Connected through the server proxy using PEXELS_API_KEY in Settings -> Secrets.',
    docsUrl: 'https://www.pexels.com/api/',
  },
  {
    id: 'Pixabay',
    name: 'Pixabay',
    mode: 'server-proxy',
    note: 'Connected through the server proxy using PIXABAY_API_KEY in Settings -> Secrets.',
    docsUrl: 'https://pixabay.com/api/docs/',
  },
];

export const CATEGORY_QUERY_MAP: Record<ImageCategory, string> = {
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

const BLOCKED_NON_MENS_RE =
  /\b(woman|women|womens|woman's|female|females|girl|girls|girlfriend|lady|ladies|gal|bride|bridal|bridesmaid|bridesmaids|wife|sister|sisters|mother|mom|daughter|miss|mrs|ms|she|her|hers|feminine|maternity|pregnant|gown|gowns|sundress|dresses|dress(?!\s+(?:shirt|shirts|shoe|shoes|pants|trouser|trousers|suit|suits|coat|coats|watch|socks|belt|collar))|skirt|skirts|blouse|blouses|saree|sarees|sari|saris|lehenga|lehengas|anarkali|anarkalis|kurti|kurtis|dupatta|dupattas|choli|ghagra|sharara|gharara|hijab|abaya|burqa|niqab|bikini|lingerie|corset|heels|stiletto|handbag|purse|lipstick|makeup|eyeshadow|mascara|manicure|bangles|payal|couple|couples|newlywed|newlyweds|husband and wife|man and woman|woman and man|bride and groom|groom and bride|wedding couple|holding hands|romantic couple|kissing|fiancee|engagement couple|two people|friends laughing|mother and son|father and daughter|sister and brother|models posing together)\b/i;

export function isMensOnlyImage(item: Pick<PixoraImage, 'title' | 'description' | 'tags' | 'externalUrl'>): boolean {
  const combined = [item.title, item.description, item.tags.join(' '), item.externalUrl ?? '']
    .join(' ')
    .replace(/[-_/]+/g, ' ');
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

interface WikimediaPage {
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

interface BackendDiscoveryResponse {
  provider: string;
  configured: boolean;
  items: PixoraImage[];
  message?: string;
}

let cachedStatus: ProviderStatusMap | null = null;

function stripHtml(raw: string): string {
  return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function inferOrientation(w = 4, h = 5): ImageOrientation {
  const ratio = w / Math.max(h, 1);
  if (ratio > 1.15) return 'Landscape';
  if (ratio < 0.85) return 'Portrait';
  return 'Square';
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

/**
 * Checks which server-side image discovery providers have keys configured.
 * Returns booleans only; no secret values ever leave the server.
 */
export async function fetchProviderStatus(force = false): Promise<ProviderStatusMap> {
  if (cachedStatus && !force) return cachedStatus;
  try {
    const res = await fetch('/api/discovery/status');
    if (!res.ok) throw new Error('status unavailable');
    const data = (await res.json()) as Partial<ProviderStatusMap>;
    cachedStatus = {
      wikimedia: Boolean(data.wikimedia ?? true),
      unsplash: Boolean(data.unsplash),
      pexels: Boolean(data.pexels),
      pixabay: Boolean(data.pixabay),
    };
    return cachedStatus;
  } catch {
    return {
      wikimedia: true,
      unsplash: false,
      pexels: false,
      pixabay: false,
    };
  }
}

async function fetchProviderViaBackend(
  provider: 'unsplash' | 'pexels' | 'pixabay' | 'wikimedia',
  category: ImageCategory | 'All',
  query?: string,
  page = 1,
  perPage = 10
): Promise<BackendDiscoveryResponse | null> {
  const effectiveCategory: ImageCategory = category === 'All' ? 'Kurta Pajama' : category;
  const searchQuery = enforceMenswearQuery(query?.trim() || CATEGORY_QUERY_MAP[effectiveCategory]);

  const params = new URLSearchParams({
    category: effectiveCategory,
    q: searchQuery,
    page: String(page),
    per_page: String(perPage),
  });

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(`/api/discovery/${provider}?${params.toString()}`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as BackendDiscoveryResponse;
    const rawItems = Array.isArray(payload.items) ? payload.items : [];
    return {
      provider: payload.provider ?? provider,
      configured: Boolean(payload.configured),
      items: rawItems.filter(isMensOnlyImage),
      message: payload.message,
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}

/**
 * Direct browser fallback for keyless Wikimedia Commons API when backend route is unavailable.
 */
export async function fetchWikimediaDiscovery(
  category: ImageCategory | 'All',
  query?: string,
  offset = 0,
  limit = 10
): Promise<PixoraImage[]> {
  const effectiveCategory: ImageCategory = category === 'All' ? 'Kurta Pajama' : category;
  const searchQuery = enforceMenswearQuery(query?.trim() || CATEGORY_QUERY_MAP[effectiveCategory]);

  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrnamespace: '6',
    gsrsearch: `${searchQuery} filetype:bitmap`,
    gsrlimit: String(limit),
    gsroffset: String(offset),
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: '800',
  });

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5500);

  try {
    const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const data = await res.json();
    const pages = Object.values((data?.query?.pages ?? {}) as Record<string, WikimediaPage>);

    return pages
      .map((page): PixoraImage | null => {
        const info = page.imageinfo?.[0];
        const imgUrl = info?.thumburl || info?.url;
        if (!imgUrl || /\.(svg|tif|tiff|pdf)$/i.test(imgUrl)) return null;

        const cleanTitle = page.title
          .replace(/^File:/i, '')
          .replace(/\.[a-zA-Z0-9]+$/, '')
          .replace(/[_-]+/g, ' ')
          .trim()
          .slice(0, 68);

        const rawDesc = stripHtml(info?.extmetadata?.ImageDescription?.value || '');
        const creator =
          stripHtml(info?.extmetadata?.Artist?.value || '').slice(0, 48) ||
          'Wikimedia Contributor';
        const license = stripHtml(info?.extmetadata?.LicenseShortName?.value || 'CC');
        const orientation = inferOrientation(info?.width, info?.height);
        const color = inferColorFromText(`${cleanTitle} ${rawDesc}`);
        const style = inferStyleFromCategory(effectiveCategory);

        return {
          id: `wiki-${page.pageid}`,
          title: cleanTitle || `${effectiveCategory} Reference`,
          description:
            rawDesc.slice(0, 220) ||
            `Automatically discovered ${effectiveCategory.toLowerCase()} visual reference from Wikimedia Commons (${license}).`,
          image: imgUrl,
          category: effectiveCategory,
          tags: [
            effectiveCategory.toLowerCase(),
            style.toLowerCase(),
            color.toLowerCase(),
            'live discovery',
            'wikimedia',
          ],
          color,
          orientation,
          style,
          creator,
          source: 'Wikimedia Commons',
          provider: 'Wikimedia',
          popularity: 82 + (page.pageid % 15),
          addedAt: new Date().toISOString().slice(0, 10),
          aspectClass:
            orientation === 'Landscape'
              ? 'aspect-[4/3]'
              : orientation === 'Square'
              ? 'aspect-square'
              : 'aspect-[3/4]',
          motif: 'fashion-silhouette',
          palette: PALETTE_BY_COLOR[color],
          externalUrl: info?.descriptionurl || info?.url,
          dimensions: info?.width && info?.height ? `${info.width} × ${info.height}` : undefined,
        };
      })
      .filter((item): item is PixoraImage => Boolean(item) && isMensOnlyImage(item!));
  } catch {
    return [];
  } finally {
    window.clearTimeout(timeout);
  }
}

/**
 * Main automatic discovery aggregator called by ThreadscapeProvider on boot,
 * category selection, and infinite scroll. Routes through backend /api/discovery/*
 * so private provider keys stay strictly on the server.
 */
export async function aggregateDiscoverFeed(options: {
  provider: 'All' | Exclude<ImageProvider, 'Pinterest'>;
  category: ImageCategory | 'All';
  query?: string;
  page?: number;
}): Promise<{
  items: PixoraImage[];
  providerNotice?: string;
}> {
  const { provider, category, query, page = 1 } = options;

  if (provider === 'Curated') {
    return { items: [] };
  }

  if (provider === 'Unsplash' || provider === 'Pexels' || provider === 'Pixabay') {
    const key = provider.toLowerCase() as 'unsplash' | 'pexels' | 'pixabay';
    const perPage = provider === 'Unsplash' ? 18 : 12;
    const effectiveQuery =
      category === 'All' && !query?.trim()
        ? 'indian man kurta sherwani blazer menswear'
        : enforceMenswearQuery(query?.trim() || '');
    const backendRes = await fetchProviderViaBackend(key, category, effectiveQuery, page, perPage);
    if (!backendRes) {
      return {
        items: [],
        providerNotice: `Unable to reach the ${provider} proxy route right now. Showing curated fallback results.`,
      };
    }
    if (!backendRes.configured) {
      return {
        items: [],
        providerNotice:
          backendRes.message ||
          `${provider} requires a server-side API key in Settings -> Secrets. Showing curated fallback results.`,
      };
    }
    return {
      items: backendRes.items,
      providerNotice: backendRes.message,
    };
  }

  if (provider === 'Wikimedia') {
    const backendRes = await fetchProviderViaBackend('wikimedia', category, query, page, 10);
    if (backendRes && backendRes.items.length > 0) {
      return { items: backendRes.items, providerNotice: backendRes.message };
    }
    const fallbackItems = await fetchWikimediaDiscovery(category, query, (page - 1) * 10, 10);
    return { items: fallbackItems };
  }

  // 'All': aggregate Wikimedia + every configured keyed server provider in parallel
  const status = await fetchProviderStatus();
  const activeProviders: Array<'wikimedia' | 'unsplash' | 'pexels' | 'pixabay'> = ['wikimedia'];
  if (status.unsplash) activeProviders.push('unsplash');
  if (status.pexels) activeProviders.push('pexels');
  if (status.pixabay) activeProviders.push('pixabay');

  const settled = await Promise.allSettled(
    activeProviders.map((p) => fetchProviderViaBackend(p, category, query, page, 8))
  );

  const collected: PixoraImage[] = [];
  let gotWikimedia = false;

  settled.forEach((result, idx) => {
    if (result.status === 'fulfilled' && result.value) {
      if (activeProviders[idx] === 'wikimedia' && result.value.items.length > 0) {
        gotWikimedia = true;
      }
      collected.push(...result.value.items);
    }
  });

  if (!gotWikimedia) {
    const wikiFallback = await fetchWikimediaDiscovery(category, query, (page - 1) * 10, 8);
    collected.push(...wikiFallback);
  }

  return { items: collected.filter(isMensOnlyImage) };
}
