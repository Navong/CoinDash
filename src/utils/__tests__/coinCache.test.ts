import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getCachedCoin,
  setCachedCoin,
  clearCache,
} from '../coinCache';
import type { Coin } from '../../types';

const MOCK_COIN: Coin = {
  id: 'bitcoin',
  symbol: 'btc',
  name: 'Bitcoin',
  image: '',
  current_price: 50000,
  market_cap: 1,
  market_cap_rank: 1,
  fully_diluted_valuation: 1,
  total_volume: 1,
  price_change_24h: 0,
  price_change_percentage_24h: 0,
  market_cap_change_24h: 0,
  market_cap_change_percentage_24h: 0,
  high_24h: 0,
  low_24h: 0,
  circulating_supply: 0,
  total_supply: 0,
  max_supply: null,
  ath: 0,
  ath_change_percentage: 0,
  ath_date: '',
  atl: 0,
  atl_change_percentage: 0,
  atl_date: '',
  last_updated: '',
};

describe('coinCache', () => {
  beforeEach(() => {
    // Simple in-memory mock for localStorage
    const store: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key: string) => store[key] ?? null),
      setItem: vi.fn((key: string, value: string) => {
        store[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete store[key];
      }),
      clear: vi.fn(() => {
        Object.keys(store).forEach((key) => delete store[key]);
      }),
      key: vi.fn(),
      length: 0,
    } as any);

    clearCache();
  });

  it('returns null when coin is not cached', () => {
    const result = getCachedCoin('bitcoin');
    expect(result).toBeNull();
  });

  it('returns cached coin after setCachedCoin', () => {
    setCachedCoin(MOCK_COIN, 1000 * 60); // 1 minute TTL
    const result = getCachedCoin('bitcoin');
    expect(result).not.toBeNull();
    expect(result?.id).toBe('bitcoin');
  });

  it('respects TTL and returns null for expired cache', () => {
    vi.useFakeTimers();

    setCachedCoin(MOCK_COIN, 1000); // 1s TTL
    expect(getCachedCoin('bitcoin', 1000)).not.toBeNull();

    // advance beyond TTL
    vi.advanceTimersByTime(2000);

    const expired = getCachedCoin('bitcoin', 1000);
    expect(expired).toBeNull();

    vi.useRealTimers();
  });
});
