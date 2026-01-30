import { WalletAnalysis, AnalysisCache, CacheEntry } from '@/types';

const CACHE_KEY = 'walletsegment_analysis_cache';
const CACHE_DURATION_DAYS = 7;
const MAX_CACHE_SIZE_MB = 5;

/**
 * Converts WalletAnalysis to cache entry with expiration
 * @param analysis Wallet analysis data
 * @returns Cache entry with timestamps
 */
function createCacheEntry(analysis: WalletAnalysis): CacheEntry {
  const now = Date.now();
  const expiresAt = now + CACHE_DURATION_DAYS * 24 * 60 * 60 * 1000;

  return {
    data: analysis,
    cachedAt: now,
    expiresAt,
  };
}

/**
 * Checks if a cache entry has expired
 * @param entry Cache entry to check
 * @returns true if entry is expired
 */
function isExpired(entry: CacheEntry): boolean {
  return Date.now() > entry.expiresAt;
}

/**
 * Gets the current cache from localStorage
 * @returns AnalysisCache object or empty object if none exists
 */
export function getCache(): AnalysisCache {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) {
      return {};
    }

    const cache: AnalysisCache = JSON.parse(cached);

    // Remove expired entries
    const cleanedCache: AnalysisCache = {};
    for (const [address, entry] of Object.entries(cache)) {
      if (!isExpired(entry)) {
        cleanedCache[address] = entry;
      }
    }

    return cleanedCache;
  } catch (error) {
    console.error('Error reading cache from localStorage:', error);
    return {};
  }
}

/**
 * Saves cache to localStorage
 * @param cache AnalysisCache to save
 */
export function saveCache(cache: AnalysisCache): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const cacheString = JSON.stringify(cache);
    const cacheSizeMB = new Blob([cacheString]).size / (1024 * 1024);

    // Check if cache exceeds max size
    if (cacheSizeMB > MAX_CACHE_SIZE_MB) {
      console.warn('Cache size exceeds maximum, cleaning old entries...');
      const cleanedCache = cleanOldEntries(cache);
      localStorage.setItem(CACHE_KEY, JSON.stringify(cleanedCache));
    } else {
      localStorage.setItem(CACHE_KEY, cacheString);
    }
  } catch (error) {
    console.error('Error saving cache to localStorage:', error);

    // If quota exceeded, try cleaning cache
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      const cleanedCache = cleanOldEntries(cache);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(cleanedCache));
      } catch (retryError) {
        console.error('Failed to save cache even after cleaning:', retryError);
      }
    }
  }
}

/**
 * Removes oldest cache entries to free up space
 * Keeps 50% of most recent entries
 * @param cache Current cache
 * @returns Cleaned cache with oldest entries removed
 */
function cleanOldEntries(cache: AnalysisCache): AnalysisCache {
  const entries = Object.entries(cache);

  // Sort by cachedAt timestamp (newest first)
  entries.sort(([, a], [, b]) => b.cachedAt - a.cachedAt);

  // Keep only the most recent 50%
  const keepCount = Math.floor(entries.length / 2);
  const keptEntries = entries.slice(0, keepCount);

  const cleanedCache: AnalysisCache = {};
  for (const [address, entry] of keptEntries) {
    cleanedCache[address] = entry;
  }

  return cleanedCache;
}

/**
 * Gets cached analysis for a wallet address
 * @param address Wallet address
 * @returns WalletAnalysis if cached and not expired, null otherwise
 */
export function getCachedAnalysis(address: string): WalletAnalysis | null {
  const cache = getCache();
  const entry = cache[address.toLowerCase()];

  if (!entry || isExpired(entry)) {
    return null;
  }

  // Convert date strings back to Date objects
  return {
    ...entry.data,
    firstTxDate: entry.data.firstTxDate ? new Date(entry.data.firstTxDate) : null,
    lastTxDate: entry.data.lastTxDate ? new Date(entry.data.lastTxDate) : null,
    analyzedAt: new Date(entry.data.analyzedAt),
  };
}

/**
 * Caches a wallet analysis
 * @param analysis Wallet analysis to cache
 */
export function setCachedAnalysis(analysis: WalletAnalysis): void {
  const cache = getCache();
  const entry = createCacheEntry(analysis);
  cache[analysis.address.toLowerCase()] = entry;
  saveCache(cache);
}

/**
 * Batch caches multiple wallet analyses
 * @param analyses Array of wallet analyses to cache
 */
export function batchCacheAnalyses(analyses: WalletAnalysis[]): void {
  const cache = getCache();

  for (const analysis of analyses) {
    const entry = createCacheEntry(analysis);
    cache[analysis.address.toLowerCase()] = entry;
  }

  saveCache(cache);
}

/**
 * Clears all cached analyses
 */
export function clearCache(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.error('Error clearing cache:', error);
  }
}

/**
 * Gets cache statistics
 * @returns Object with cache size info
 */
export function getCacheStats(): {
  totalEntries: number;
  validEntries: number;
  expiredEntries: number;
  cacheSizeKB: number;
} {
  const cache = getCache();
  const entries = Object.values(cache);

  const validEntries = entries.filter((entry) => !isExpired(entry)).length;
  const expiredEntries = entries.length - validEntries;

  const cacheString = JSON.stringify(cache);
  const cacheSizeKB = new Blob([cacheString]).size / 1024;

  return {
    totalEntries: entries.length,
    validEntries,
    expiredEntries,
    cacheSizeKB: Math.round(cacheSizeKB * 100) / 100,
  };
}
