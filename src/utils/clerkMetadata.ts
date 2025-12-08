import { useUser } from '@clerk/clerk-react';
import type { PortfolioItem } from '../types';

interface UserMetadata {
  watchlist?: string[];
  portfolio?: PortfolioItem[];
}

/**
 * Sync watchlist and portfolio with Clerk user metadata
 */
export const useClerkMetadataSync = () => {
  const { user, isLoaded } = useUser();

  /**
   * Load watchlist from Clerk metadata
   */
  const loadWatchlist = async (): Promise<string[]> => {
    if (!user || !isLoaded) return [];

    try {
      const metadata = user.unsafeMetadata as UserMetadata;
      return metadata.watchlist || [];
    } catch (error) {
      console.error('Failed to load watchlist from Clerk:', error);
      return [];
    }
  };

  /**
   * Load portfolio from Clerk metadata
   */
  const loadPortfolio = async (): Promise<PortfolioItem[]> => {
    if (!user || !isLoaded) return [];

    try {
      const metadata = user.unsafeMetadata as UserMetadata;
      return metadata.portfolio || [];
    } catch (error) {
      console.error('Failed to load portfolio from Clerk:', error);
      return [];
    }
  };

  /**
   * Save watchlist to Clerk metadata
   */
  const saveWatchlist = async (watchlist: string[]): Promise<boolean> => {
    if (!user || !isLoaded) return false;

    try {
      await user.update({
        unsafeMetadata: {
          ...(user.unsafeMetadata || {}),
          watchlist,
        },
      });
      return true;
    } catch (error) {
      console.error('Failed to save watchlist to Clerk:', error);
      return false;
    }
  };

  /**
   * Save portfolio to Clerk metadata
   */
  const savePortfolio = async (portfolio: PortfolioItem[]): Promise<boolean> => {
    if (!user || !isLoaded) return false;

    try {
      await user.update({
        unsafeMetadata: {
          ...(user.unsafeMetadata || {}),
          portfolio,
        },
      });
      return true;
    } catch (error) {
      console.error('Failed to save portfolio to Clerk:', error);
      return false;
    }
  };

  /**
   * Save both watchlist and portfolio in a single update
   */
  const saveAll = async (watchlist: string[], portfolio: PortfolioItem[]): Promise<boolean> => {
    if (!user || !isLoaded) return false;

    try {
      await user.update({
        unsafeMetadata: {
          ...(user.unsafeMetadata || {}),
          watchlist,
          portfolio,
        },
      });
      return true;
    } catch (error) {
      console.error('Failed to save data to Clerk:', error);
      return false;
    }
  };

  return {
    loadWatchlist,
    loadPortfolio,
    saveWatchlist,
    savePortfolio,
    saveAll,
    isReady: isLoaded && !!user,
  };
};
