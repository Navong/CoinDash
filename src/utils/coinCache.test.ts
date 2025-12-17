import { describe, it, expect, beforeEach } from 'vitest';
import { setCachedCoin, getCachedCoin, clearCache } from './coinCache';

// Simple in-memory localStorage mock for tests
class LocalStorageMock {
  private store: Record<string, string> = {};

  getItem(key: string) {
    return this.store[key] ?? null;
  }

  setItem(key: string, value: string) {
    this.store[key] = value;
  }

  removeItem(key: string) {
    delete this.store[key];
  }

  clear() {
    this.store = {};
  }
}

// Attach mock to globalThis if not present
if (typeof globalThis.localStorage === 'undefined') {
  // @ts-expect-error adding to global for tests
  globalThis.localStorage = new LocalStorageMock();
}

describe('coinCache basic behavior', () => {
  const sampleCoin = {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
  } as any;

  beforeEach(() => {
    clearCache();
  });

  it('returns null when coin is not cached', () => {
    const result = getCachedCoin('bitcoin');
    expect(result).toBeNull();
  });

  it('returns coin after it has been cached', () => {
    setCachedCoin(sampleCoin);
    const result = getCachedCoin('bitcoin');
    expect(result).toEqual(sampleCoin);
  });
});
