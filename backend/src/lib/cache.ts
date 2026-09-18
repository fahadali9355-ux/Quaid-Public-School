interface CacheEntry<T> {
  value: T;
  expiry: number;
}

class MemoryCache {
  private store = new Map<string, CacheEntry<any>>();

  /**
   * Retrieve item from cache if not expired
   */
  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiry) {
      this.store.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Set item in cache with TTL in seconds (default: 300s / 5 mins)
   */
  set<T>(key: string, value: T, ttlSeconds: number = 300): void {
    this.store.set(key, {
      value,
      expiry: Date.now() + ttlSeconds * 1000,
    });
  }

  /**
   * Delete specific key
   */
  del(key: string): void {
    this.store.delete(key);
  }

  /**
   * Invalidate keys starting with a prefix (e.g. 'public:', 'auth:')
   */
  invalidatePrefix(prefix: string): void {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  /**
   * Clear entire cache
   */
  clear(): void {
    this.store.clear();
  }
}

export const cache = new MemoryCache();
export default cache;
