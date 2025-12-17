import { describe, it, expect } from 'vitest';
import { getCoinImageUrl } from './cryptoApi';

describe('getCoinImageUrl', () => {
  it('builds URL with given coin id and size', () => {
    const url = getCoinImageUrl('bitcoin', 'large');
    expect(url).toBe('https://cdn.jsdelivr.net/gh/simplr-sh/coin-logos/images/bitcoin/large.png');
  });

  it('defaults size to small when not provided', () => {
    const url = getCoinImageUrl('ethereum');
    expect(url).toBe('https://cdn.jsdelivr.net/gh/simplr-sh/coin-logos/images/ethereum/small.png');
  });
});
