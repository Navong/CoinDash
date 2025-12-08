import type { Coin } from '../types';

interface CachedCoin {
  data: Coin;
  timestamp: number;
  expiresAt: number;
}

interface CachedPage {
  data: Coin[];
  timestamp: number;
  expiresAt: number;
}

interface CoinCache {
  coins: Record<string, CachedCoin>;
  pages: Record<string, CachedPage>; // Key: "page:1:perPage:15"
  lastUpdated: number;
}

const CACHE_KEY = 'coindash-coin-cache';
const MAX_CACHE_SIZE = 500; // Maximum number of coins to cache
const DEFAULT_TTL = 1000 * 60 * 10; // 10 minutes default TTL

/**
 * Get cache from localStorage
 */
const getCache = (): CoinCache => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (error) {
    console.error('Failed to read cache from localStorage:', error);
  }
  return { coins: {}, pages: {}, lastUpdated: Date.now() };
};

/**
 * Save cache to localStorage
 */
const saveCache = (cache: CoinCache): void => {
  try {
    // Ensure pages object exists
    if (!cache.pages) {
      cache.pages = {};
    }

    // Limit cache size to prevent localStorage overflow
    const coinEntries = Object.entries(cache.coins);
    if (coinEntries.length > MAX_CACHE_SIZE) {
      // Remove oldest entries (by timestamp)
      const sorted = coinEntries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      const toKeep = sorted.slice(-MAX_CACHE_SIZE);
      cache.coins = Object.fromEntries(toKeep);
    }

    // Limit page cache size (keep last 20 pages)
    const pageEntries = Object.entries(cache.pages);
    if (pageEntries.length > 20) {
      const sorted = pageEntries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      const toKeep = sorted.slice(-20);
      cache.pages = Object.fromEntries(toKeep);
    }

    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.error('Failed to save cache to localStorage:', error);
    // If localStorage is full, try to clear old entries
    try {
      const entries = Object.entries(cache.coins);
      const recent = entries.slice(-Math.floor(MAX_CACHE_SIZE * 0.5));
      cache.coins = Object.fromEntries(recent);
      // Clear pages if still too large
      if (cache.pages) {
        const pageEntries = Object.entries(cache.pages);
        if (pageEntries.length > 10) {
          const sorted = pageEntries.sort((a, b) => a[1].timestamp - b[1].timestamp);
          cache.pages = Object.fromEntries(sorted.slice(-10));
        }
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (e) {
      console.error('Failed to save reduced cache:', e);
    }
  }
};

/**
 * Check if cached coin is still valid
 */
const isCacheValid = (cached: CachedCoin, ttl: number = DEFAULT_TTL): boolean => {
  return Date.now() < cached.expiresAt && (Date.now() - cached.timestamp) < ttl;
};

/**
 * Check if cached page is still valid
 */
const isPageCacheValid = (cached: CachedPage, ttl: number = DEFAULT_TTL): boolean => {
  return Date.now() < cached.expiresAt && (Date.now() - cached.timestamp) < ttl;
};

/**
 * Get coin from cache
 */
export const getCachedCoin = (coinId: string, ttl?: number): Coin | null => {
  const cache = getCache();
  const cached = cache.coins[coinId];

  if (cached && isCacheValid(cached, ttl)) {
    const age = Math.round((Date.now() - cached.timestamp) / 1000);
    console.log(`✅ Cache HIT: Coin "${coinId}" (age: ${age}s)`);
    return cached.data;
  }

  // Remove expired entry
  if (cached && !isCacheValid(cached)) {
    delete cache.coins[coinId];
    saveCache(cache);
  }

  return null;
};

/**
 * Get multiple coins from cache
 * Returns object with coinId -> Coin mapping for cached coins
 * and array of coinIds that need to be fetched
 */
export const getCachedCoins = (coinIds: string[], ttl?: number): {
  cached: Record<string, Coin>;
  missing: string[];
} => {
  const cached: Record<string, Coin> = {};
  const missing: string[] = [];

  coinIds.forEach(coinId => {
    const coin = getCachedCoin(coinId, ttl);
    if (coin) {
      cached[coinId] = coin;
    } else {
      missing.push(coinId);
    }
  });

  if (Object.keys(cached).length > 0) {
    console.log(`✅ Cache HIT: ${Object.keys(cached).length}/${coinIds.length} coins cached (missing: ${missing.length})`);
  }

  return { cached, missing };
};

/**
 * Save coin to cache
 */
export const setCachedCoin = (coin: Coin, ttl: number = DEFAULT_TTL): void => {
  const cache = getCache();
  cache.coins[coin.id] = {
    data: coin,
    timestamp: Date.now(),
    expiresAt: Date.now() + ttl,
  };
  cache.lastUpdated = Date.now();
  saveCache(cache);
};

/**
 * Save multiple coins to cache
 */
export const setCachedCoins = (coins: Coin[], ttl: number = DEFAULT_TTL): void => {
  const cache = getCache();
  const now = Date.now();

  coins.forEach(coin => {
    cache.coins[coin.id] = {
      data: coin,
      timestamp: now,
      expiresAt: now + ttl,
    };
  });

  cache.lastUpdated = now;
  saveCache(cache);
  if (coins.length > 0) {
    console.log(`💾 Cached: ${coins.length} coins (TTL: ${Math.round(ttl / 1000)}s)`);
  }
};

/**
 * Clear expired entries from cache
 */
export const cleanExpiredCache = (): void => {
  const cache = getCache();
  const now = Date.now();
  let cleaned = false;

  // Clean expired coins
  Object.keys(cache.coins).forEach(coinId => {
    if (cache.coins[coinId].expiresAt < now) {
      delete cache.coins[coinId];
      cleaned = true;
    }
  });

  // Clean expired pages
  if (cache.pages) {
    Object.keys(cache.pages).forEach(pageKey => {
      if (cache.pages[pageKey].expiresAt < now) {
        delete cache.pages[pageKey];
        cleaned = true;
      }
    });
  }

  if (cleaned) {
    saveCache(cache);
  } else {
    // Ensure cache is saved even if no cleaning happened (updates lastUpdated)
    saveCache(cache);
  }
};

/**
 * Clear all cache
 */
export const clearCache = (): void => {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.error('Failed to clear cache:', error);
  }
};

/**
 * Get cached page data
 */
export const getCachedPage = (page: number, perPage: number, ttl?: number): Coin[] | null => {
  const cache = getCache();
  const pageKey = `page:${page}:perPage:${perPage}`;
  const cached = cache.pages?.[pageKey];

  if (cached && isPageCacheValid(cached, ttl)) {
    const age = Math.round((Date.now() - cached.timestamp) / 1000);
    console.log(`✅ Cache HIT: Page ${page} (${perPage} items, age: ${age}s)`);
    return cached.data;
  }

  // Remove expired entry
  if (cached && !isPageCacheValid(cached)) {
    delete cache.pages[pageKey];
    saveCache(cache);
  }

  return null;
};

/**
 * Save page data to cache
 */
export const setCachedPage = (page: number, perPage: number, coins: Coin[], ttl: number = DEFAULT_TTL): void => {
  const cache = getCache();
  const pageKey = `page:${page}:perPage:${perPage}`;
  const now = Date.now();

  cache.pages[pageKey] = {
    data: coins,
    timestamp: now,
    expiresAt: now + ttl,
  };

  cache.lastUpdated = now;
  saveCache(cache);
  console.log(`💾 Cached: Page ${page} (${coins.length} coins, TTL: ${Math.round(ttl / 1000)}s)`);
};

/**
 * Get cache stats
 */
export const getCacheStats = (): { size: number; pages: number; lastUpdated: number } => {
  const cache = getCache();
  return {
    size: Object.keys(cache.coins).length,
    pages: Object.keys(cache.pages).length,
    lastUpdated: cache.lastUpdated,
  };
};
