import { useEffect, useRef, useCallback } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { useStore } from '../store/useStore';
import { useClerkMetadataSync } from '../utils/clerkMetadata';

/**
 * Hook to sync Zustand store with Clerk user metadata
 * Loads data on mount and syncs changes to Clerk
 */
export const useClerkDataSync = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const { loadWatchlist, loadPortfolio, saveWatchlist, savePortfolio, isReady } = useClerkMetadataSync();
  const { _setWatchlist, _setPortfolio, _enableClerkSync, _disableClerkSync, watchlist, portfolio } = useStore();

  // Track if we're currently loading from Clerk to prevent sync loops
  const isLoadingRef = useRef(false);
  const lastUserIdRef = useRef<string | null>(null);
  const hasLoadedRef = useRef(false);

  // Memoize sync functions to prevent infinite loops
  const handleSaveWatchlist = useCallback(async (watchlistToSave: string[]): Promise<boolean> => {
    if (isLoadingRef.current) return false;
    return await saveWatchlist(watchlistToSave);
  }, [saveWatchlist]);

  const handleSavePortfolio = useCallback(async (portfolioToSave: typeof portfolio): Promise<boolean> => {
    if (isLoadingRef.current) return false;
    return await savePortfolio(portfolioToSave);
  }, [savePortfolio]);

  // Clear user-specific data when user signs out or changes
  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      // Clear watchlist and portfolio when signed out
      isLoadingRef.current = true;
      _setWatchlist([]);
      _setPortfolio([]);
      _disableClerkSync();
      lastUserIdRef.current = null;
      hasLoadedRef.current = false;
      isLoadingRef.current = false;
    }
  }, [isSignedIn, isLoaded, _setWatchlist, _setPortfolio, _disableClerkSync]);

  // Load data from Clerk when user signs in
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !isReady || !user) return;

    // Only load if user changed or we haven't loaded yet
    if (lastUserIdRef.current === user.id && hasLoadedRef.current) return;

    isLoadingRef.current = true;
    lastUserIdRef.current = user.id;

    // Load watchlist and portfolio from Clerk
    Promise.all([
      loadWatchlist(),
      loadPortfolio(),
    ]).then(([loadedWatchlist, loadedPortfolio]) => {
      // Always set the data from Clerk (even if empty) to ensure we have the correct user's data
      _setWatchlist(loadedWatchlist);
      _setPortfolio(loadedPortfolio);
      hasLoadedRef.current = true;
      isLoadingRef.current = false;
    }).catch((error) => {
      console.error('Failed to load data from Clerk:', error);
      isLoadingRef.current = false;
    });

    // Enable Clerk sync
    _enableClerkSync({
      saveWatchlist: handleSaveWatchlist,
      savePortfolio: handleSavePortfolio,
    });
  }, [isSignedIn, isLoaded, isReady, user?.id, loadWatchlist, loadPortfolio, _setWatchlist, _setPortfolio, _enableClerkSync, handleSaveWatchlist, handleSavePortfolio]);

  // Sync current state to Clerk when data changes (debounced)
  useEffect(() => {
    if (!isSignedIn || !isReady || isLoadingRef.current || !hasLoadedRef.current) return;

    // Debounce sync to avoid too many API calls
    const timeoutId = setTimeout(() => {
      handleSaveWatchlist(watchlist).catch(console.error);
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [watchlist, isSignedIn, isReady, handleSaveWatchlist]);

  useEffect(() => {
    if (!isSignedIn || !isReady || isLoadingRef.current || !hasLoadedRef.current) return;

    // Debounce sync to avoid too many API calls
    const timeoutId = setTimeout(() => {
      handleSavePortfolio(portfolio).catch(console.error);
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [portfolio, isSignedIn, isReady, handleSavePortfolio]);
};
