export type ImageCategory =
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

export type ImageProvider =
  | 'Curated'
  | 'Wikimedia'
  | 'Unsplash'
  | 'Pexels'
  | 'Pixabay'
  | 'Pinterest';

export type ImageOrientation = 'Portrait' | 'Landscape' | 'Square';

export type ImageColor =
  | 'Black'
  | 'White'
  | 'Blue'
  | 'Red'
  | 'Green'
  | 'Beige'
  | 'Multicolor';

export type ImageStyle =
  | 'Minimal'
  | 'Aesthetic'
  | 'Modern'
  | 'Luxury'
  | 'Vintage'
  | 'Abstract';

export type ArtMotif =
  | 'interior-arch'
  | 'architecture-grid'
  | 'fashion-silhouette'
  | 'landscape-layers'
  | 'wallpaper-waves'
  | 'food-still-life'
  | 'automotive-profile'
  | 'tech-interface'
  | 'art-bauhaus'
  | 'minimalism-zen'
  | 'travel-vista'
  | 'photography-aperture'
  | 'lifestyle-desk'
  | 'botanical-plate';

export interface PixoraImage {
  id: string;
  title: string;
  description: string;
  image?: string;
  category: ImageCategory;
  tags: string[];
  color: ImageColor;
  orientation: ImageOrientation;
  style: ImageStyle;
  creator: string;
  source: string;
  provider?: ImageProvider;
  popularity: number;
  addedAt: string;
  aspectClass?: string;
  motif: ArtMotif;
  palette: [string, string, string, string];
  featured?: boolean;
  trending?: boolean;
  editorPick?: boolean;
  isImported?: boolean;
  externalUrl?: string;
  exif?: string;
  dimensions?: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  imageIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type SortOption = 'Recommended' | 'Most Popular' | 'Recently Added' | 'Trending';

export interface FilterState {
  category: string;
  orientation: string;
  color: string;
  style: string;
  sortBy: SortOption;
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type GridDensity = 'compact' | 'balanced' | 'spacious';

export interface UserSettings {
  theme: ThemeMode;
  density: GridDensity;
  favoriteCategories: ImageCategory[];
  showCaptions: boolean;
  displayName: string;
}

export interface AIQueryIntent {
  keywords: string[];
  categories: ImageCategory[];
  colors: ImageColor[];
  styles: ImageStyle[];
  orientations: ImageOrientation[];
  summary: string;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  intent?: AIQueryIntent;
  recommendedIds?: string[];
  refinementSuggestions?: string[];
  relatedSearches?: string[];
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning';
}
