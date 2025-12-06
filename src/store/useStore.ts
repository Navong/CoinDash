import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ViewState, type PortfolioItem } from '../types';

// Import for Clerk metadata sync (will be used in a hook)
let clerkSyncEnabled = false;
let syncFunctions: {
  saveWatchlist?: (watchlist: string[]) => Promise<boolean>;
  savePortfolio?: (portfolio: PortfolioItem[]) => Promise<boolean>;
} = {};

interface LivePriceData {
  price: number;
  changePercent: number;
}

interface State {
  theme: 'light' | 'dark';
  watchlist: string[];
  currentView: ViewState;
  selectedCoinId: string | null;
  portfolio: PortfolioItem[];
  livePrices: Record<string, LivePriceData>;

  // Actions
  toggleTheme: () => void;
  addToWatchlist: (id: string) => void;
  removeFromWatchlist: (id: string) => void;
  setView: (view: ViewState) => void;
  selectCoin: (id: string) => void;
  addToPortfolio: (item: Omit<PortfolioItem, 'id'>) => void;
  removeFromPortfolio: (coinId: string) => void;
  updateLivePrices: (prices: Record<string, LivePriceData>) => void;

  // Internal sync methods (for Clerk integration)
  _setWatchlist: (watchlist: string[]) => void;
  _setPortfolio: (portfolio: PortfolioItem[]) => void;
  _enableClerkSync: (functions: { saveWatchlist?: (watchlist: string[]) => Promise<boolean>; savePortfolio?: (portfolio: PortfolioItem[]) => Promise<boolean> }) => void;
  _disableClerkSync: () => void;
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      theme: 'dark', // Default to dark for crypto vibes
      watchlist: [],
      currentView: ViewState.DASHBOARD,
      selectedCoinId: null,
      portfolio: [],
      livePrices: {},

      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        set({ theme: newTheme });
        // Direct DOM manipulation for Tailwind dark mode
        if (newTheme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },

      addToWatchlist: (id) => {
        const newWatchlist = [...get().watchlist, id];
        set({ watchlist: newWatchlist });
        // Sync with Clerk if enabled
        if (clerkSyncEnabled && syncFunctions.saveWatchlist) {
          syncFunctions.saveWatchlist(newWatchlist).catch(console.error);
        }
      },

      removeFromWatchlist: (id) => {
        const newWatchlist = get().watchlist.filter((w) => w !== id);
        set({ watchlist: newWatchlist });
        // Sync with Clerk if enabled
        if (clerkSyncEnabled && syncFunctions.saveWatchlist) {
          syncFunctions.saveWatchlist(newWatchlist).catch(console.error);
        }
      },

      setView: (view) => set({ currentView: view }),

      selectCoin: (id) => set({
        selectedCoinId: id,
        currentView: ViewState.DETAILS
      }),

      addToPortfolio: (newItem) => {
        const state = get();
        const existingIndex = state.portfolio.findIndex(p => p.coinId === newItem.coinId);
        let newPortfolio: PortfolioItem[];

        if (existingIndex >= 0) {
          // Update existing holdings (weighted average price calculation)
          const existing = state.portfolio[existingIndex];
          const totalValue = (existing.amount * existing.avgBuyPrice) + (newItem.amount * newItem.avgBuyPrice);
          const newAmount = existing.amount + newItem.amount;
          const newAvg = totalValue / newAmount;

          newPortfolio = [...state.portfolio];
          newPortfolio[existingIndex] = { ...existing, amount: newAmount, avgBuyPrice: newAvg };
        } else {
          // Add new item
          newPortfolio = [...state.portfolio, { ...newItem, id: crypto.randomUUID() }];
        }

        set({ portfolio: newPortfolio });
        // Sync with Clerk if enabled
        if (clerkSyncEnabled && syncFunctions.savePortfolio) {
          syncFunctions.savePortfolio(newPortfolio).catch(console.error);
        }
      },

      removeFromPortfolio: (coinId) => {
        const newPortfolio = get().portfolio.filter(p => p.coinId !== coinId);
        set({ portfolio: newPortfolio });
        // Sync with Clerk if enabled
        if (clerkSyncEnabled && syncFunctions.savePortfolio) {
          syncFunctions.savePortfolio(newPortfolio).catch(console.error);
        }
      },

      updateLivePrices: (newPrices) => set((state) => ({
        livePrices: { ...state.livePrices, ...newPrices }
      })),

      // Internal sync functions (called by hook)
      _setWatchlist: (watchlist: string[]) => set({ watchlist }),
      _setPortfolio: (portfolio: PortfolioItem[]) => set({ portfolio }),
      _enableClerkSync: (functions: typeof syncFunctions) => {
        clerkSyncEnabled = true;
        syncFunctions = functions;
      },
      _disableClerkSync: () => {
        clerkSyncEnabled = false;
        syncFunctions = {};
      },
    }),
    {
      name: 'coindash-storage',
      partialize: (state) => ({
        // Only persist theme - it's not user-specific
        theme: state.theme,
        // Don't persist watchlist/portfolio in localStorage - use Clerk metadata instead
        // This prevents data leakage between users
      }),
    }
  )
);