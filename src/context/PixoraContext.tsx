import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_COLLECTIONS } from '../data/collections';
import { PIXORA_IMAGES } from '../data/images';
import {
  aggregateDiscoverFeed,
  fetchProviderStatus,
  ProviderStatusMap,
} from '../services/imageDiscoveryService';
import {
  AIChatMessage,
  Collection,
  ImageCategory,
  ImageProvider,
  PixoraImage,
  ToastItem,
  UserSettings,
} from '../types';
import { runLocalDiscovery } from '../utils/aiEngine';

export type DiscoveryProviderFilter = 'All' | Exclude<ImageProvider, 'Pinterest'>;

const STORAGE_KEYS = {
  wishlist: 'threadscape_wishlist_v4',
  collections: 'threadscape_collections_v4',
  customImages: 'threadscape_custom_images_v4',
  recentSearches: 'threadscape_recent_searches_v4',
  recentlyViewed: 'threadscape_recently_viewed_v4',
  settings: 'threadscape_settings_v4',
  aiMessages: 'threadscape_ai_messages_v4',
};

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  density: 'balanced',
  favoriteCategories: ['Kurta Pajama', 'Sherwani', 'Double Breasted Blazer'],
  showCaptions: true,
  displayName: 'Curator',
};

const WELCOME_AI_MESSAGE: AIChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Describe your garment, color, or occasion — I will surface matching men\'s looks across kurta pajama, pathani, shawl, jodhpuri, sherwani, blazer, handwork, shacket, and indo-western.',
  timestamp: new Date().toISOString(),
  refinementSuggestions: [
    'Show me ivory silk kurta pajama looks.',
    'Find sharp black pathani suits with shawls.',
    'Show me royal embroidered sherwani and handwork.',
    'Find charcoal double breasted blazers.',
  ],
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mergeUniqueImages(existing: PixoraImage[], incoming: PixoraImage[]): PixoraImage[] {
  const seen = new Set(existing.map((i) => i.id));
  const merged = [...existing];
  for (const item of incoming) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

interface PixoraContextValue {
  allImages: PixoraImage[];
  discoveredImages: PixoraImage[];
  activeProvider: DiscoveryProviderFilter;
  setActiveProvider: (provider: DiscoveryProviderFilter) => void;
  isAggregating: boolean;
  providerNotice?: string;
  providerStatus: ProviderStatusMap;
  discoverForView: (category: ImageCategory | 'All', query?: string, providerOverride?: DiscoveryProviderFilter) => Promise<void>;
  loadMoreFromProviders: (category: ImageCategory | 'All', query?: string) => Promise<number>;

  wishlistIds: string[];
  collections: Collection[];
  recentSearches: string[];
  recentlyViewedIds: string[];
  settings: UserSettings;
  toasts: ToastItem[];
  activeModalImage: PixoraImage | null;
  isAIAssistantOpen: boolean;
  isImporterOpen: boolean;
  aiMessages: AIChatMessage[];

  isSaved: (id: string) => boolean;
  toggleWishlist: (id: string) => void;
  addImportedImage: (image: PixoraImage, collectionId?: string) => void;
  removeCustomImage: (id: string) => void;

  createCollection: (name: string, description: string, initialImageId?: string) => Collection;
  renameCollection: (id: string, name: string, description: string) => void;
  deleteCollection: (id: string) => void;
  toggleImageInCollection: (collectionId: string, imageId: string) => void;
  getCollectionsForImage: (imageId: string) => Collection[];

  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  markViewed: (imageId: string) => void;
  clearRecentlyViewed: () => void;

  updateSettings: (partial: Partial<UserSettings>) => void;
  toggleTheme: () => void;
  toggleFavoriteCategory: (category: ImageCategory) => void;

  openModalImage: (image: PixoraImage) => void;
  closeModalImage: () => void;
  setAIAssistantOpen: (open: boolean) => void;
  setImporterOpen: (open: boolean) => void;

  sendAIPrompt: (prompt: string) => AIChatMessage;
  askAIAboutImage: (image: PixoraImage, customPrompt?: string) => void;
  clearAIChat: () => void;

  shareImage: (image: PixoraImage) => void;
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  exportUserData: () => void;
  resetDemoData: () => void;
}

const PixoraContext = createContext<PixoraContextValue | undefined>(undefined);

export const PixoraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customImages, setCustomImages] = useState<PixoraImage[]>(() =>
    readStorage<PixoraImage[]>(STORAGE_KEYS.customImages, [])
  );
  const [discoveredImages, setDiscoveredImages] = useState<PixoraImage[]>([]);
  const [activeProvider, setActiveProvider] = useState<DiscoveryProviderFilter>('All');
  const [isAggregating, setIsAggregating] = useState(false);
  const [providerNotice, setProviderNotice] = useState<string | undefined>(undefined);
  const [providerStatus, setProviderStatus] = useState<ProviderStatusMap>({
    wikimedia: true,
    unsplash: true,
    pexels: false,
    pixabay: false,
  });
  const discoverPageRef = useRef<Record<string, number>>({});
  const activeFetchKeyRef = useRef<string>('');

  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, ['1', '4', '6'])
  );
  const [collections, setCollections] = useState<Collection[]>(() =>
    readStorage<Collection[]>(STORAGE_KEYS.collections, INITIAL_COLLECTIONS)
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.recentSearches, [])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.recentlyViewed, ['1', '2', '8'])
  );
  const [settings, setSettings] = useState<UserSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage<Partial<UserSettings>>(STORAGE_KEYS.settings, {}),
  }));
  const [aiMessages, setAIMessages] = useState<AIChatMessage[]>(() => {
    const saved = readStorage<AIChatMessage[]>(STORAGE_KEYS.aiMessages, []);
    return saved.length > 0 ? saved : [WELCOME_AI_MESSAGE];
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [activeModalImage, setActiveModalImage] = useState<PixoraImage | null>(null);
  const [isAIAssistantOpen, setAIAssistantOpen] = useState(false);
  const [isImporterOpen, setImporterOpen] = useState(false);

  const allImages = useMemo(
    () => mergeUniqueImages(mergeUniqueImages(customImages, discoveredImages), PIXORA_IMAGES),
    [customImages, discoveredImages]
  );

  // Automatic multi-provider discovery helper
  const discoverForView = useCallback(
    async (
      category: ImageCategory | 'All',
      query?: string,
      providerOverride?: DiscoveryProviderFilter
    ) => {
      const provider = providerOverride ?? activeProvider;
      const cacheKey = `${provider}::${category}::${(query ?? '').trim().toLowerCase()}`;
      if (activeFetchKeyRef.current === cacheKey && discoverPageRef.current[cacheKey]) {
        return;
      }
      activeFetchKeyRef.current = cacheKey;
      setIsAggregating(true);
      try {
        const res = await aggregateDiscoverFeed({ provider, category, query, page: 1 });
        setProviderNotice(res.providerNotice);
        if (res.items.length > 0) {
          setDiscoveredImages((prev) => mergeUniqueImages(prev, res.items));
          discoverPageRef.current[cacheKey] = 1;
        }
      } finally {
        if (activeFetchKeyRef.current === cacheKey) {
          setIsAggregating(false);
        }
      }
    },
    [activeProvider]
  );

  const loadMoreFromProviders = useCallback(
    async (category: ImageCategory | 'All', query?: string): Promise<number> => {
      if (activeProvider === 'Curated') return 0;
      const cacheKey = `${activeProvider}::${category}::${(query ?? '').trim().toLowerCase()}`;
      const nextPage = (discoverPageRef.current[cacheKey] ?? 1) + 1;
      setIsAggregating(true);
      try {
        const res = await aggregateDiscoverFeed({
          provider: activeProvider,
          category,
          query,
          page: nextPage,
        });
        setProviderNotice(res.providerNotice);
        if (res.items.length > 0) {
          setDiscoveredImages((prev) => mergeUniqueImages(prev, res.items));
          discoverPageRef.current[cacheKey] = nextPage;
          return res.items.length;
        }
        return 0;
      } finally {
        setIsAggregating(false);
      }
    },
    [activeProvider]
  );

  // Automatically hydrate feed with live menswear providers and verify status on first load
  useEffect(() => {
    void fetchProviderStatus().then((status) => {
      setProviderStatus(status);
      void discoverForView('All', undefined, 'All');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist to LocalStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.customImages, JSON.stringify(customImages));
    } catch { /* ignore storage quota errors */ }
  }, [customImages]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch { /* ignore */ }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.collections, JSON.stringify(collections));
    } catch { /* ignore */ }
  }, [collections]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.recentSearches, JSON.stringify(recentSearches));
    } catch { /* ignore */ }
  }, [recentSearches]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.recentlyViewed, JSON.stringify(recentlyViewedIds));
    } catch { /* ignore */ }
  }, [recentlyViewedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch { /* ignore */ }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.aiMessages, JSON.stringify(aiMessages.slice(-24)));
    } catch { /* ignore */ }
  }, [aiMessages]);

  // Keep Threadscape on its unified light gallery canvas (no day/night toggle)
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const isSaved = useCallback((id: string) => wishlistIds.includes(id), [wishlistIds]);

  const toggleWishlist = useCallback(
    (id: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(id);
        if (exists) {
          showToast('Removed from wishlist', 'info');
          return prev.filter((item) => item !== id);
        }
        showToast('Saved to wishlist', 'success');
        return [id, ...prev];
      });
    },
    [showToast]
  );

  const addImportedImage = useCallback(
    (image: PixoraImage, collectionId?: string) => {
      setCustomImages((prev) => [image, ...prev]);
      setWishlistIds((prev) => (prev.includes(image.id) ? prev : [image.id, ...prev]));
      if (collectionId) {
        setCollections((prev) =>
          prev.map((col) =>
            col.id === collectionId && !col.imageIds.includes(image.id)
              ? {
                  ...col,
                  imageIds: [image.id, ...col.imageIds],
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : col
          )
        );
      }
      showToast(`Saved "${image.title}" to your wishlist`, 'success');
    },
    [showToast]
  );

  const removeCustomImage = useCallback(
    (id: string) => {
      setCustomImages((prev) => prev.filter((i) => i.id !== id));
      setWishlistIds((prev) => prev.filter((i) => i !== id));
      setCollections((prev) =>
        prev.map((c) => ({ ...c, imageIds: c.imageIds.filter((i) => i !== id) }))
      );
      showToast('Imported image deleted', 'info');
    },
    [showToast]
  );

  const createCollection = useCallback(
    (name: string, description: string, initialImageId?: string): Collection => {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const today = new Date().toISOString().slice(0, 10);
      const newCol: Collection = {
        id: `${slug || 'collection'}-${Date.now().toString(36)}`,
        name: name.trim(),
        description: description.trim() || 'Curated visual inspiration collection.',
        imageIds: initialImageId ? [initialImageId] : [],
        createdAt: today,
        updatedAt: today,
      };
      setCollections((prev) => [newCol, ...prev]);
      if (initialImageId) {
        setWishlistIds((prev) => (prev.includes(initialImageId) ? prev : [initialImageId, ...prev]));
      }
      showToast(`Created collection "${newCol.name}"`, 'success');
      return newCol;
    },
    [showToast]
  );

  const renameCollection = useCallback(
    (id: string, name: string, description: string) => {
      setCollections((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                name: name.trim() || c.name,
                description: description.trim(),
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : c
        )
      );
      showToast('Collection updated', 'success');
    },
    [showToast]
  );

  const deleteCollection = useCallback(
    (id: string) => {
      setCollections((prev) => prev.filter((c) => c.id !== id));
      showToast('Collection deleted', 'info');
    },
    [showToast]
  );

  const toggleImageInCollection = useCallback(
    (collectionId: string, imageId: string) => {
      setCollections((prev) =>
        prev.map((c) => {
          if (c.id !== collectionId) return c;
          const exists = c.imageIds.includes(imageId);
          showToast(
            exists ? `Removed from ${c.name}` : `Added to ${c.name}`,
            exists ? 'info' : 'success'
          );
          return {
            ...c,
            imageIds: exists
              ? c.imageIds.filter((i) => i !== imageId)
              : [imageId, ...c.imageIds],
            updatedAt: new Date().toISOString().slice(0, 10),
          };
        })
      );
      setWishlistIds((prev) => (prev.includes(imageId) ? prev : [imageId, ...prev]));
    },
    [showToast]
  );

  const getCollectionsForImage = useCallback(
    (imageId: string) => collections.filter((c) => c.imageIds.includes(imageId)),
    [collections]
  );

  const addRecentSearch = useCallback((query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 8)
    );
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    showToast('Search history cleared', 'info');
  }, [showToast]);

  const markViewed = useCallback((imageId: string) => {
    setRecentlyViewedIds((prev) => [imageId, ...prev.filter((id) => id !== imageId)].slice(0, 14));
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewedIds([]);
    showToast('Recently viewed history cleared', 'info');
  }, [showToast]);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({ ...prev, theme: 'light' }));
  }, []);

  const toggleFavoriteCategory = useCallback((category: ImageCategory) => {
    setSettings((prev) => {
      const exists = prev.favoriteCategories.includes(category);
      const next = exists
        ? prev.favoriteCategories.filter((c) => c !== category)
        : [...prev.favoriteCategories, category];
      return { ...prev, favoriteCategories: next };
    });
  }, []);

  const openModalImage = useCallback(
    (image: PixoraImage) => {
      setActiveModalImage(image);
      markViewed(image.id);
    },
    [markViewed]
  );

  const closeModalImage = useCallback(() => {
    setActiveModalImage(null);
  }, []);

  const sendAIPrompt = useCallback(
    (prompt: string): AIChatMessage => {
      const clean = prompt.trim();
      const userMsg: AIChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: clean,
        timestamp: new Date().toISOString(),
      };

      const prevIntent = [...aiMessages].reverse().find((m) => m.role === 'assistant' && m.intent)?.intent;
      const { intent, results, reply, refinements, relatedSearches } = runLocalDiscovery(
        clean,
        allImages,
        prevIntent
      );

      const assistantMsg: AIChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        content: reply,
        timestamp: new Date().toISOString(),
        intent,
        recommendedIds: results.map((r) => r.id),
        refinementSuggestions: refinements,
        relatedSearches,
      };

      setAIMessages((prev) => [...prev, userMsg, assistantMsg]);
      return assistantMsg;
    },
    [aiMessages, allImages]
  );

  const clearAIChat = useCallback(() => {
    setAIMessages([WELCOME_AI_MESSAGE]);
    showToast('AI conversation reset', 'info');
  }, [showToast]);

  const askAIAboutImage = useCallback(
    (image: PixoraImage, customPrompt?: string) => {
      const prompt =
        customPrompt ||
        `Find ${image.style.toLowerCase()} ${image.color.toLowerCase()} ${image.category.toLowerCase()} inspiration similar to "${image.title}"`;
      const userMsg: AIChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: prompt,
        timestamp: new Date().toISOString(),
      };
      const { intent, results, reply, refinements, relatedSearches } = runLocalDiscovery(
        prompt,
        allImages
      );
      const filteredResults = results.filter((r) => r.id !== image.id);
      const assistantMsg: AIChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        content: reply,
        timestamp: new Date().toISOString(),
        intent,
        recommendedIds: (filteredResults.length >= 3 ? filteredResults : results).map((r) => r.id),
        refinementSuggestions: refinements,
        relatedSearches,
      };
      setAIMessages((prev) => [...prev, userMsg, assistantMsg]);
      setActiveModalImage(null);
      setAIAssistantOpen(true);
    },
    [allImages]
  );

  const shareImage = useCallback(
    (image: PixoraImage) => {
      const shareUrl = `${window.location.origin}/image/${image.id}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(shareUrl)
          .then(() => showToast(`Link copied for "${image.title}"`, 'success'))
          .catch(() => showToast(`Share path: /image/${image.id}`, 'info'));
      } else {
        showToast(`Share path: /image/${image.id}`, 'info');
      }
    },
    [showToast]
  );

  const exportUserData = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      wishlistIds,
      collections,
      customImages,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `threadscape-library-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported your Threadscape library', 'success');
  }, [wishlistIds, collections, customImages, settings, showToast]);

  const resetDemoData = useCallback(() => {
    setCustomImages([]);
    setWishlistIds(['1', '4', '6']);
    setCollections(INITIAL_COLLECTIONS);
    setRecentSearches([]);
    setRecentlyViewedIds(['1', '2', '8']);
    setSettings(DEFAULT_SETTINGS);
    setAIMessages([WELCOME_AI_MESSAGE]);
    showToast('Workspace reset to default library', 'info');
  }, [showToast]);

  const value = useMemo<PixoraContextValue>(
    () => ({
      allImages,
      discoveredImages,
      activeProvider,
      setActiveProvider,
      isAggregating,
      providerNotice,
      providerStatus,
      discoverForView,
      loadMoreFromProviders,
      wishlistIds,
      collections,
      recentSearches,
      recentlyViewedIds,
      settings,
      toasts,
      activeModalImage,
      isAIAssistantOpen,
      isImporterOpen,
      aiMessages,
      isSaved,
      toggleWishlist,
      addImportedImage,
      removeCustomImage,
      createCollection,
      renameCollection,
      deleteCollection,
      toggleImageInCollection,
      getCollectionsForImage,
      addRecentSearch,
      clearRecentSearches,
      markViewed,
      clearRecentlyViewed,
      updateSettings,
      toggleTheme,
      toggleFavoriteCategory,
      openModalImage,
      closeModalImage,
      setAIAssistantOpen,
      setImporterOpen,
      sendAIPrompt,
      askAIAboutImage,
      clearAIChat,
      shareImage,
      showToast,
      dismissToast,
      exportUserData,
      resetDemoData,
    }),
    [
      allImages,
      discoveredImages,
      activeProvider,
      isAggregating,
      providerNotice,
      providerStatus,
      discoverForView,
      loadMoreFromProviders,
      wishlistIds,
      collections,
      recentSearches,
      recentlyViewedIds,
      settings,
      toasts,
      activeModalImage,
      isAIAssistantOpen,
      isImporterOpen,
      aiMessages,
      isSaved,
      toggleWishlist,
      addImportedImage,
      removeCustomImage,
      createCollection,
      renameCollection,
      deleteCollection,
      toggleImageInCollection,
      getCollectionsForImage,
      addRecentSearch,
      clearRecentSearches,
      markViewed,
      clearRecentlyViewed,
      updateSettings,
      toggleTheme,
      toggleFavoriteCategory,
      openModalImage,
      closeModalImage,
      sendAIPrompt,
      askAIAboutImage,
      clearAIChat,
      shareImage,
      showToast,
      dismissToast,
      exportUserData,
      resetDemoData,
    ]
  );

  return <PixoraContext.Provider value={value}>{children}</PixoraContext.Provider>;
};

export function usePixora(): PixoraContextValue {
  const ctx = useContext(PixoraContext);
  if (!ctx) throw new Error('usePixora must be used inside PixoraProvider');
  return ctx;
}
