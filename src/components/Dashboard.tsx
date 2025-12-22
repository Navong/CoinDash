import React, { useState, useRef, useEffect, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth, SignInButton } from '@clerk/clerk-react';
import { clerkAppearance } from '../config/clerkAppearance';
import { fetchCoins } from '../api/cryptoApi';
import { useStore } from '../store/useStore';
import { Button } from './Button';
import { CoinImage } from './CoinImage';
import type { Coin } from '../types';
import { Star, TrendingUp, TrendingDown, Search, Zap, Globe, ChevronLeft, ChevronRight } from 'lucide-react';

interface CoinRowProps {
  coin: Coin;
  watchlist: string[];
  onWatchlistToggle: (e: React.MouseEvent, id: string) => void;
  onSelect: (id: string) => void;
  isSignedIn: boolean;
}

// Mobile Card Component
const CoinCard: React.FC<CoinRowProps> = memo(({ coin, watchlist, onWatchlistToggle, onSelect, isSignedIn }) => {
  // ✅ GOOD: Selector for specific coin
  const livePrice = useStore(state => state.livePrices[coin.symbol.toLowerCase()]);
  const currentPrice = livePrice?.price || coin.current_price;
  const priceChange = livePrice?.changePercent || coin.price_change_percentage_24h;
  const isPositive = priceChange >= 0;

  return (
    <div
      onClick={() => onSelect(coin.id)}
      className={`
        bg-white dark:bg-[#0f111a] rounded-xl p-4 border cursor-pointer transition-all duration-200
        ${isPositive
          ? 'border-green-200 dark:border-green-900/30 hover:border-green-300 dark:hover:border-green-800'
          : 'border-red-200 dark:border-red-900/30 hover:border-red-300 dark:hover:border-red-800'
        }
        active:scale-[0.98]
      `}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center flex-1 min-w-0">
          <div className="flex-shrink-0 h-12 w-12 relative">
            <CoinImage coinId={coin.id} src={coin.image} alt={coin.name} className="h-12 w-12 rounded-full bg-white dark:bg-gray-800 p-0.5 shadow-sm" />
          </div>
          <div className="ml-3 min-w-0 flex-1">
            <div className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 truncate">
              {coin.name}
              <span className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${livePrice ? 'bg-green-500 animate-pulse' : 'bg-gray-300 dark:bg-gray-600'}`} title={livePrice ? "Live Data" : "Delayed Data"}></span>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">{coin.symbol}</div>
          </div>
        </div>
        <div className="flex-shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
          {isSignedIn ? (
            <button
              onClick={(e) => onWatchlistToggle(e, coin.id)}
              className="text-gray-400 hover:text-yellow-500 focus:outline-none transition-colors p-2 -mr-2"
              title={watchlist.includes(coin.id) ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              <Star
                className={`h-5 w-5 ${watchlist.includes(coin.id) ? 'fill-yellow-500 text-yellow-500' : ''}`}
              />
            </button>
          ) : (
            <SignInButton mode="modal" appearance={clerkAppearance}>
              <button
                onClick={(e) => e.stopPropagation()}
                className="text-gray-300 dark:text-gray-600 hover:text-gray-400 dark:hover:text-gray-500 focus:outline-none transition-colors p-2 -mr-2"
                title="Sign in to add to watchlist"
              >
                <Star className="h-5 w-5" />
              </button>
            </SignInButton>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Price</div>
          <div className="text-lg font-bold text-gray-900 dark:text-white font-mono tracking-tight">
            ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">24h</div>
          <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-bold ${isPositive
            ? 'text-green-600 dark:text-green-400 bg-green-100/50 dark:bg-green-900/20'
            : 'text-red-600 dark:text-red-400 bg-red-100/50 dark:bg-red-900/20'
            }`}>
            {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
            {Math.abs(priceChange).toFixed(2)}%
          </span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500 dark:text-gray-400">Market Cap</span>
          <span className="text-gray-700 dark:text-gray-300 font-bold">${(coin.market_cap / 1_000_000_000).toFixed(2)}B</span>
        </div>
      </div>
    </div>
  );
});

CoinCard.displayName = 'CoinCard';

// Desktop Table Row Component
// ✅ GOOD: Memoized component
const CoinRow: React.FC<CoinRowProps> = memo(({ coin, watchlist, onWatchlistToggle, onSelect, isSignedIn }) => {
  // ✅ GOOD: Selector for specific coin
  const livePrice = useStore(state => state.livePrices[coin.symbol.toLowerCase()]);
  const currentPrice = livePrice?.price || coin.current_price;
  const priceChange = livePrice?.changePercent || coin.price_change_percentage_24h;

  const prevPriceRef = useRef(currentPrice);
  const [flashClass, setFlashClass] = useState('');

  useEffect(() => {
    const prev = prevPriceRef.current;

    if (currentPrice > prev) {
      setFlashClass('animate-flash-green');
    } else if (currentPrice < prev) {
      setFlashClass('animate-flash-red');
    }

    prevPriceRef.current = currentPrice;

    if (currentPrice !== prev) {
      const timer = setTimeout(() => {
        setFlashClass('');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [currentPrice]);

  const isPositive = priceChange >= 0;

  return (
    <tr
      onClick={() => onSelect(coin.id)}
      className={`
        border-b border-gray-100 dark:border-gray-800/50 cursor-pointer transition-all duration-200
        ${isPositive
          ? 'bg-green-500/5 hover:bg-green-500/10 dark:bg-green-500/[0.03] dark:hover:bg-green-500/[0.08]'
          : 'bg-red-500/5 hover:bg-red-500/10 dark:bg-red-500/[0.03] dark:hover:bg-red-500/[0.08]'
        }
        ${flashClass}
      `}
    >
      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10 relative">
            <CoinImage coinId={coin.id} src={coin.image} alt={coin.name} className="h-10 w-10 rounded-full bg-white dark:bg-gray-800 p-0.5 shadow-sm" />
          </div>
          <div className="ml-3 sm:ml-4">
            <div className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              {coin.name}
              <span className={`inline-block w-2 h-2 rounded-full ${livePrice ? 'bg-green-500 animate-pulse' : 'bg-gray-300 dark:bg-gray-600'}`} title={livePrice ? "Live Data" : "Delayed Data"}></span>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">{coin.symbol}</div>
          </div>
        </div>
      </td>
      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-gray-900 dark:text-white font-mono tracking-tight">
        ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 })}
      </td>
      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-right text-sm">
        <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-bold ${isPositive
          ? 'text-green-600 dark:text-green-400 bg-green-100/50 dark:bg-green-900/20'
          : 'text-red-600 dark:text-red-400 bg-red-100/50 dark:bg-red-900/20'
          }`}>
          {isPositive ? <TrendingUp className="w-3.5 h-3.5 mr-1" /> : <TrendingDown className="w-3.5 h-3.5 mr-1" />}
          {Math.abs(priceChange).toFixed(2)}%
        </span>
      </td>
      <td className="hidden md:table-cell px-6 py-4 whitespace-nowrap text-right text-sm text-gray-700 dark:text-gray-300 font-bold">
        ${(coin.market_cap / 1_000_000_000).toFixed(2)}B
      </td>
      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        {isSignedIn ? (
          <button
            onClick={(e) => onWatchlistToggle(e, coin.id)}
            className="text-gray-400 hover:text-yellow-500 focus:outline-none transition-colors p-1"
            title={watchlist.includes(coin.id) ? 'Remove from watchlist' : 'Add to watchlist'}
          >
            <Star
              className={`h-5 w-5 ${watchlist.includes(coin.id) ? 'fill-yellow-500 text-yellow-500' : ''}`}
            />
          </button>
        ) : (
          <SignInButton mode="modal" appearance={clerkAppearance}>
            <button
              onClick={(e) => e.stopPropagation()}
              className="text-gray-300 dark:text-gray-600 hover:text-gray-400 dark:hover:text-gray-500 focus:outline-none transition-colors p-1 cursor-pointer"
              title="Sign in to add to watchlist"
            >
              <Star className="h-5 w-5" />
            </button>
          </SignInButton>
        )}
      </td>
    </tr>
  );
});

CoinRow.displayName = 'CoinRow';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  const getPages = () => {
    // Basic logic to match the UI style: 1 2 3 4 5 ... totalPages
    // Adjust based on current page if needed, but the screenshot shows a simple start sequence
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage < 5) {
        pages.push(1, 2, 3, 4, 5, '...', totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 mt-10 mb-6 px-2">
      <button
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="p-2 sm:p-2.5 text-gray-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-gray-400 transition-colors touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
        aria-label="Previous page"
      >
        <ChevronLeft size={20} />
      </button>

      <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto max-w-[calc(100vw-120px)] sm:max-w-none">
        {getPages().map((page, idx) => (
          <React.Fragment key={idx}>
            {page === '...' ? (
              <span className="px-2 sm:px-3 py-1 text-gray-400 text-sm">...</span>
            ) : (
              <button
                onClick={() => onPageChange(page as number)}
                className={`
                  min-w-[44px] sm:min-w-[40px] h-11 sm:h-10 flex items-center justify-center text-sm font-bold rounded-xl transition-all touch-manipulation
                  ${currentPage === page
                    ? 'bg-[#eefed0] text-[#3f6212] dark:bg-[#d9f99d]/20 dark:text-[#bef264]'
                    : 'text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700'
                  }
                `}
                aria-label={`Go to page ${page}`}
              >
                {page}
              </button>
            )}
          </React.Fragment>
        ))}
      </div>

      <button
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="p-2 sm:p-2.5 text-gray-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-gray-400 transition-colors touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
        aria-label="Next page"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const itemsPerPage = 15;
  // CryptoCompare top list usually has hundreds of items.
  // We'll set a reasonable limit to match the screenshot's '192' pages if possible.
  const totalPages = 133; // Approx 2000 / 15

  const { isSignedIn } = useAuth();
  const { watchlist, addToWatchlist, removeFromWatchlist } = useStore();

  const { data: coins, isLoading, isError } = useQuery<Coin[]>({
    queryKey: ['coins', page],
    queryFn: () => fetchCoins(page, itemsPerPage),
    staleTime: 1000 * 60 * 5, // 5 minutes - matches localStorage cache TTL
    gcTime: 1000 * 60 * 30, // Keep in memory for 30 minutes
    placeholderData: (previousData) => previousData,
    retry: 3
  });

  const handleWatchlistToggle = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!isSignedIn) {
      return;
    }
    if (watchlist.includes(id)) {
      removeFromWatchlist(id);
    } else {
      addToWatchlist(id);
    }
  };

  const filteredCoins = coins?.filter(c => {
    return c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase());
  });

  if (isLoading && !coins) {
    return (
      <div className="space-y-4">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="h-20 w-full bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700">
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <Globe className="text-red-500 w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Network Error</h3>
        <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">We couldn't reach the crypto data nodes. Please check your connection and try again.</p>
        <Button onClick={() => window.location.reload()}>Reconnect Now</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4">
        <div className="relative w-full sm:flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
            <Search className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search assets..."
            className="block w-full pl-10 sm:pl-11 pr-3 py-3 sm:py-4 border border-gray-200 dark:border-gray-700 rounded-xl sm:rounded-2xl leading-5 bg-white dark:bg-[#0f111a] text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm sm:text-base transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center justify-center text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl whitespace-nowrap border border-indigo-100 dark:border-indigo-800/30 shadow-sm">
          <Zap className="w-3.5 h-3.5 mr-2 animate-pulse" />
          <span className="hidden sm:inline">Cross-Exchange Feed Active</span>
          <span className="sm:hidden">Live Feed</span>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {filteredCoins && filteredCoins.length > 0 ? (
          filteredCoins.map((coin) => (
            <CoinCard
              key={coin.id}
              coin={coin}
              watchlist={watchlist}
              onWatchlistToggle={handleWatchlistToggle}
              onSelect={(id) => navigate(`/coin/${id}`)}
              isSignedIn={isSignedIn ?? false}
            />
          ))
        ) : (
          <div className="bg-white dark:bg-[#0f111a] rounded-xl p-12 text-center border border-gray-200 dark:border-gray-800">
            <div className="flex flex-col items-center">
              <Search className="w-12 h-12 text-gray-300 dark:text-gray-700 mb-3" />
              <p className="text-gray-500 dark:text-gray-400 font-medium">No assets found matching "{search}"</p>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-hidden bg-white dark:bg-[#0f111a] shadow-xl rounded-2xl border border-gray-200 dark:border-gray-800">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead className="bg-gray-50 dark:bg-gray-900/30">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Asset Name</th>
                <th scope="col" className="px-6 py-4 text-right text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Market Price</th>
                <th scope="col" className="px-6 py-4 text-right text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">24h Performance</th>
                <th scope="col" className="hidden md:table-cell px-6 py-4 text-right text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Cap ($B)</th>
                <th scope="col" className="px-6 py-4 text-right text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Track</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredCoins && filteredCoins.length > 0 ? (
                filteredCoins.map((coin) => (
                  <CoinRow
                    key={coin.id}
                    coin={coin}
                    watchlist={watchlist}
                    onWatchlistToggle={handleWatchlistToggle}
                    onSelect={(id) => navigate(`/coin/${id}`)}
                    isSignedIn={isSignedIn ?? false}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center">
                      <Search className="w-12 h-12 text-gray-300 dark:text-gray-700 mb-3" />
                      <p className="text-gray-500 dark:text-gray-400 font-medium">No assets found matching "{search}"</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={(p) => {
          setPage(p);
          // Scroll to top on page change
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
};