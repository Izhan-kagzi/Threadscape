import {
  AIQueryIntent,
  ImageCategory,
  ImageColor,
  ImageOrientation,
  ImageStyle,
  PixoraImage,
} from '../types';

const CATEGORY_SYNONYMS: Record<ImageCategory, string[]> = {
  'Kurta Pajama': ['kurta', 'pajama', 'pyjama', 'churidar', 'raw silk kurta', 'cotton kurta', 'ethnic set', 'lucknowi', 'chikankari kurta'],
  Pathani: ['pathani', 'salwar', 'khan suit', 'afghani', 'black pathani', 'collared kurta', 'utility kurta'],
  Shawl: ['shawl', 'pashmina', 'kani', 'doshala', 'lohi', 'kashmiri', 'wrap', 'stole', 'draped shawl'],
  Jodhpuri: ['jodhpuri', 'bandhgala', 'prince coat', 'royal suit', 'closed collar', 'brass button', 'nehru suit'],
  'Open Jodhpuri': ['open jodhpuri', 'unbuttoned', 'open bandhgala', 'open front', 'nehru jacket', 'layered jodhpuri'],
  Sherwani: ['sherwani', 'achkan', 'groom', 'groomwear', 'wedding sherwani', 'reception sherwani', 'royal'],
  Blazer: ['blazer', 'single breasted', 'sport coat', 'jacket', 'suit jacket', 'formal blazer', 'tailored blazer'],
  'Double Breasted Blazer': ['double breasted', 'double-breasted', 'db blazer', 'peak lapel', 'six button', '4x2', '6x2'],
  'Stitched Pant Shirt': ['stitched', 'pant shirt', 'shirt', 'trousers', 'pants', 'formal shirt', 'tailored trousers', 'poplin', 'bespoke shirt'],
  Handwork: ['handwork', 'embroidery', 'embroidered', 'zardozi', 'aari', 'resham', 'zari', 'sequin', 'cutdana', 'mirror work', 'artisan'],
  Shacket: ['shacket', 'overshirt', 'shirt jacket', 'utility jacket', 'layering shirt', 'casual jacket', 'flannel'],
  'Indo-Western': ['indo-western', 'indo western', 'indowestern', 'fusion', 'asymmetrical', 'draped jacket', 'cowl', 'modern ethnic'],
};

const COLOR_SYNONYMS: Record<ImageColor, string[]> = {
  Black: ['black', 'dark', 'obsidian', 'charcoal', 'noir', 'night', 'moody', 'shadow', 'onyx', 'darker'],
  White: ['white', 'ivory', 'alabaster', 'chalk', 'bright', 'light', 'clean', 'ecru', 'snow', 'lighter'],
  Blue: ['blue', 'cobalt', 'navy', 'indigo', 'azure', 'ultramarine', 'slate', 'ocean', 'sky', 'sapphire'],
  Red: ['red', 'crimson', 'vermilion', 'terracotta', 'burgundy', 'ruby', 'scarlet'],
  Green: ['green', 'emerald', 'moss', 'sage', 'jade', 'forest', 'pine', 'olive', 'fern', 'botanical'],
  Beige: ['beige', 'cream', 'sand', 'warm', 'neutral', 'travertine', 'oak', 'linen', 'taupe', 'tan', 'earthy'],
  Multicolor: ['multicolor', 'colorful', 'color', 'rainbow', 'chromatic', 'vibrant', 'sunset', 'prism'],
};

const STYLE_SYNONYMS: Record<ImageStyle, string[]> = {
  Minimal: ['minimal', 'minimalist', 'clean', 'simple', 'quiet', 'calm', 'restrained', 'less'],
  Aesthetic: ['aesthetic', 'moody', 'dreamy', 'atmospheric', 'cinematic', 'poetic', 'serene'],
  Modern: ['modern', 'contemporary', 'sleek', 'architectural', 'professional', 'current', 'fresh'],
  Luxury: ['luxury', 'luxurious', 'refined', 'upscale', 'high-end', 'editorial', 'sculptural', 'rich', 'premium'],
  Vintage: ['vintage', 'retro', 'classic', 'heritage', 'analog', 'film', 'timeless', 'mid-century'],
  Abstract: ['abstract', 'geometric', 'fluid', 'waves', 'bauhaus', 'experimental', 'conceptual'],
};

const ORIENTATION_SYNONYMS: Record<ImageOrientation, string[]> = {
  Portrait: ['portrait', 'vertical', 'tall', 'mobile', 'phone', 'lockscreen'],
  Landscape: ['landscape', 'horizontal', 'wide', 'desktop', 'banner', 'widescreen'],
  Square: ['square', 'balanced', 'instagram', '1:1'],
};

const STOP_WORDS = new Set([
  'show', 'me', 'find', 'give', 'discover', 'love', 'want', 'need', 'looking', 'for', 'some',
  'more', 'very', 'really', 'with', 'and', 'the', 'that', 'this', 'from', 'into', 'like',
  'designs', 'design', 'ideas', 'inspiration', 'images', 'pictures', 'photos', 'please',
  'make', 'it', 'a', 'an', 'of', 'in', 'on', 'to', 'my', 'i', 'let', 'pixora',
]);

function normalizeText(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ');
}

export function parseAIQuery(prompt: string, previousIntent?: AIQueryIntent): AIQueryIntent {
  const normalized = normalizeText(prompt);
  const words = normalized.split(/\s+/).filter(Boolean);
  const isRefinement = /\b(more|make it|only|also|darker|lighter|warmer|cooler|switch to|instead|just)\b/i.test(prompt);

  const categories = new Set<ImageCategory>(isRefinement && previousIntent ? previousIntent.categories : []);
  const colors = new Set<ImageColor>(isRefinement && previousIntent ? previousIntent.colors : []);
  const styles = new Set<ImageStyle>(isRefinement && previousIntent ? previousIntent.styles : []);
  const orientations = new Set<ImageOrientation>(isRefinement && previousIntent ? previousIntent.orientations : []);

  for (const [cat, syns] of Object.entries(CATEGORY_SYNONYMS) as [ImageCategory, string[]][]) {
    if (syns.some((syn) => normalized.includes(syn))) {
      categories.add(cat);
    }
  }

  for (const [color, syns] of Object.entries(COLOR_SYNONYMS) as [ImageColor, string[]][]) {
    if (syns.some((syn) => words.includes(syn) || (syn.length > 4 && normalized.includes(syn)))) {
      if (isRefinement && /darker/i.test(prompt) && color === 'Black') {
        colors.delete('White');
        colors.delete('Beige');
      }
      if (isRefinement && /lighter|brighter/i.test(prompt) && color === 'White') {
        colors.delete('Black');
      }
      colors.add(color);
    }
  }

  for (const [style, syns] of Object.entries(STYLE_SYNONYMS) as [ImageStyle, string[]][]) {
    if (syns.some((syn) => normalized.includes(syn))) {
      styles.add(style);
    }
  }

  for (const [ori, syns] of Object.entries(ORIENTATION_SYNONYMS) as [ImageOrientation, string[]][]) {
    if (syns.some((syn) => normalized.includes(syn))) {
      if (isRefinement) orientations.clear();
      orientations.add(ori);
    }
  }

  const keywordSet = new Set<string>(isRefinement && previousIntent ? previousIntent.keywords : []);
  for (const w of words) {
    if (w.length >= 3 && !STOP_WORDS.has(w)) {
      keywordSet.add(w);
    }
  }

  const parts: string[] = [];
  if (styles.size > 0) parts.push(Array.from(styles).slice(0, 2).join(' & '));
  if (colors.size > 0) parts.push(Array.from(colors).slice(0, 2).join(' + '));
  if (categories.size > 0) parts.push(Array.from(categories).slice(0, 2).join(', '));
  if (orientations.size > 0) parts.push(Array.from(orientations)[0]);

  return {
    keywords: Array.from(keywordSet).slice(0, 10),
    categories: Array.from(categories),
    colors: Array.from(colors),
    styles: Array.from(styles),
    orientations: Array.from(orientations),
    summary: parts.length > 0 ? parts.join(' · ') : prompt.trim().slice(0, 48),
  };
}

export function scoreImageForIntent(img: PixoraImage, intent: AIQueryIntent): number {
  let score = 0;
  const titleLower = img.title.toLowerCase();
  const descLower = img.description.toLowerCase();
  const tagsLower = img.tags.map((t) => t.toLowerCase());

  if (intent.categories.includes(img.category)) score += 32;
  if (intent.colors.includes(img.color)) score += 20;
  if (intent.styles.includes(img.style)) score += 18;
  if (intent.orientations.includes(img.orientation)) score += 16;

  for (const kw of intent.keywords) {
    if (titleLower.includes(kw)) score += 22;
    if (tagsLower.some((t) => t.includes(kw))) score += 16;
    if (descLower.includes(kw)) score += 9;
    if (img.category.toLowerCase().includes(kw)) score += 12;
    if (img.color.toLowerCase().includes(kw)) score += 10;
    if (img.style.toLowerCase().includes(kw)) score += 10;
  }

  // Slight boost for photographic originals and popularity tie-breaking
  if (img.image) score += 3;
  score += img.popularity * 0.08;

  return score;
}

export function runLocalDiscovery(
  prompt: string,
  allImages: PixoraImage[],
  previousIntent?: AIQueryIntent
): {
  intent: AIQueryIntent;
  results: PixoraImage[];
  reply: string;
  refinements: string[];
  relatedSearches: string[];
} {
  const intent = parseAIQuery(prompt, previousIntent);
  const scored = allImages
    .map((img) => ({ img, score: scoreImageForIntent(img, intent) }))
    .sort((a, b) => b.score - a.score);

  const highConfidence = scored.filter((s) => s.score >= 22).map((s) => s.img);
  const results = (highConfidence.length >= 4 ? highConfidence : scored.map((s) => s.img)).slice(0, 12);

  const topCats = Array.from(new Set(results.slice(0, 6).map((r) => r.category))).slice(0, 3);
  const descriptor: string[] = [];
  if (intent.styles.length) descriptor.push(intent.styles.join(' and ').toLowerCase());
  if (intent.colors.length) descriptor.push(intent.colors.join(' & ').toLowerCase());

  const reply =
    highConfidence.length >= 4
      ? `I curated ${results.length} visual references matching ${descriptor.length ? `${descriptor.join(' ')} ` : ''}direction across ${topCats.join(', ')}. Use the suggestions below to refine tone, palette, or framing.`
      : `Here are ${results.length} close visual matches pulled from ${topCats.join(', ')}. Try naming a mood (minimal, luxury, vintage), palette (black, blue, beige), or orientation (portrait, landscape) to narrow the selection.`;

  const refinements: string[] = [];
  if (!intent.colors.includes('Black')) refinements.push('Make it darker');
  if (!intent.styles.includes('Minimal')) refinements.push('More minimal');
  if (!intent.orientations.includes('Portrait')) refinements.push('Only portrait');
  if (!intent.orientations.includes('Landscape')) refinements.push('Only landscape');
  if (!intent.colors.includes('Beige')) refinements.push('Warmer neutral tones');
  if (!intent.colors.includes('Blue')) refinements.push('With blue accents');

  return {
    intent,
    results,
    reply,
    refinements: refinements.slice(0, 4),
    relatedSearches: topCats.map((cat) => `${intent.colors[0] ? `${intent.colors[0]} ` : ''}${cat.toLowerCase()} looks`).slice(0, 3),
  };
}

export function getRelatedImages(
  target: PixoraImage,
  allImages: PixoraImage[],
  limit = 8
): PixoraImage[] {
  const targetTags = new Set(target.tags.map((t) => t.toLowerCase()));
  return allImages
    .filter((img) => img.id !== target.id)
    .map((img) => {
      let score = 0;
      if (img.category === target.category) score += 28;
      if (img.color === target.color) score += 16;
      if (img.style === target.style) score += 14;
      if (img.orientation === target.orientation) score += 6;
      if (img.motif === target.motif) score += 8;
      for (const tag of img.tags) {
        if (targetTags.has(tag.toLowerCase())) score += 10;
      }
      score += img.popularity * 0.04;
      return { img, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.img);
}

export function getPersonalizedRecommendations(
  allImages: PixoraImage[],
  wishlistIds: string[],
  recentlyViewedIds: string[],
  favoriteCategories: ImageCategory[],
  limit = 12
): PixoraImage[] {
  const savedSet = new Set(wishlistIds);
  const seedImages = allImages.filter(
    (img) => savedSet.has(img.id) || recentlyViewedIds.includes(img.id)
  );

  if (seedImages.length === 0 && favoriteCategories.length === 0) {
    return [...allImages]
      .sort((a, b) => (b.editorPick ? 12 : 0) + b.popularity - ((a.editorPick ? 12 : 0) + a.popularity))
      .slice(0, limit);
  }

  const catWeight = new Map<string, number>();
  const colorWeight = new Map<string, number>();
  const styleWeight = new Map<string, number>();

  for (const cat of favoriteCategories) {
    catWeight.set(cat, (catWeight.get(cat) ?? 0) + 4);
  }

  for (const img of seedImages) {
    const w = savedSet.has(img.id) ? 3 : 1.5;
    catWeight.set(img.category, (catWeight.get(img.category) ?? 0) + w);
    colorWeight.set(img.color, (colorWeight.get(img.color) ?? 0) + w * 0.7);
    styleWeight.set(img.style, (styleWeight.get(img.style) ?? 0) + w * 0.8);
  }

  return allImages
    .filter((img) => !savedSet.has(img.id))
    .map((img) => ({
      img,
      score:
        (catWeight.get(img.category) ?? 0) * 5 +
        (colorWeight.get(img.color) ?? 0) * 4 +
        (styleWeight.get(img.style) ?? 0) * 4 +
        img.popularity * 0.15,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((e) => e.img);
}

export function getTasteSummary(
  allImages: PixoraImage[],
  wishlistIds: string[]
): { topCategories: string[]; topColors: string[]; topStyles: string[] } {
  const saved = allImages.filter((i) => wishlistIds.includes(i.id));
  const count = (arr: string[]) => {
    const map = new Map<string, number>();
    arr.forEach((v) => map.set(v, (map.get(v) ?? 0) + 1));
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map((e) => e[0]);
  };
  return {
    topCategories: count(saved.map((i) => i.category)),
    topColors: count(saved.map((i) => i.color)),
    topStyles: count(saved.map((i) => i.style)),
  };
}

export interface ImageAIInsights {
  mood: string;
  harmony: string;
  pairing: string;
  suggestedPrompts: string[];
  basePrompt: string;
}

const STYLE_MOOD_MAP: Record<ImageStyle, string> = {
  Minimal: 'Calm, restrained, and uncluttered with generous negative space.',
  Aesthetic: 'Atmospheric and evocative, shaped by tonal depth and quiet rhythm.',
  Modern: 'Contemporary, crisp, and architecturally balanced.',
  Luxury: 'Refined and tactile, highlighting elevated materials and poised framing.',
  Vintage: 'Warm and nostalgic with timeless archival character.',
  Abstract: 'Expressive and form-driven, balancing geometry with fluid motion.',
};

const COLOR_HARMONY_MAP: Record<ImageColor, string> = {
  Black: 'High-contrast monochrome depth anchored by charcoal and obsidian shadow.',
  White: 'Airy alabaster clarity designed to amplify natural light and form.',
  Blue: 'Cool slate and cobalt tones that evoke focus, distance, and serenity.',
  Red: 'Grounded crimson and terracotta accents providing poised visual warmth.',
  Green: 'Botanical moss and jade hues conveying quiet organic equilibrium.',
  Beige: 'Soft travertine, linen, and oak neutrals suited to warm calm spaces.',
  Multicolor: 'Balanced chromatic interplay combining distinct mineral pigments.',
};

export function getImageAIInsights(item: PixoraImage): ImageAIInsights {
  const orientationNote =
    item.orientation === 'Portrait'
      ? 'Ideal for mobile wallpapers, lookbooks, or vertical editorial frames.'
      : item.orientation === 'Landscape'
      ? 'Well suited for desktop canvases, wide banners, and architectural spreads.'
      : 'Balanced 1:1 framing tailored to grid showcases and moodboards.';

  const basePrompt = `Find ${item.style.toLowerCase()} ${item.color.toLowerCase()} ${item.category.toLowerCase()} inspiration similar to "${item.title}"`;

  return {
    mood: STYLE_MOOD_MAP[item.style],
    harmony: COLOR_HARMONY_MAP[item.color],
    pairing: orientationNote,
    basePrompt,
    suggestedPrompts: [
      `More ${item.style.toLowerCase()} ${item.category.toLowerCase()}`,
      `Same ${item.color.toLowerCase()} palette, different category`,
      `Make it darker and more atmospheric`,
      `${item.orientation} framing like this`,
    ],
  };
}

