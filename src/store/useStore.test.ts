import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './useStore';
import { ViewState } from '../types';

// Helper to reset store between tests
const resetStore = () => {
  useStore.setState({
    theme: 'dark',
    watchlist: [],
    currentView: ViewState.DASHBOARD,
    selectedCoinId: null,
    portfolio: [],
    livePrices: {},
  } as any);
};

describe('useStore basic behavior', () => {
  beforeEach(() => {
    resetStore();
  });

  it('has dark theme by default', () => {
    const theme = useStore.getState().theme;
    expect(theme).toBe('dark');
  });

  it('can add and remove items from watchlist', () => {
    const { addToWatchlist, removeFromWatchlist } = useStore.getState();

    addToWatchlist('bitcoin');
    addToWatchlist('ethereum');

    expect(useStore.getState().watchlist).toEqual(['bitcoin', 'ethereum']);

    removeFromWatchlist('bitcoin');
    expect(useStore.getState().watchlist).toEqual(['ethereum']);
  });

  it('selectCoin sets selectedCoinId and switches view to DETAILS', () => {
    const { selectCoin } = useStore.getState();

    selectCoin('bitcoin');

    const state = useStore.getState();
    expect(state.selectedCoinId).toBe('bitcoin');
    expect(state.currentView).toBe(ViewState.DETAILS);
  });
});
