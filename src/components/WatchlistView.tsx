import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { SignInButton, useAuth } from '@clerk/clerk-react';
import { clerkAppearance } from '../config/clerkAppearance';
import { useStore } from '../store/useStore';
import { fetchCoinsByIds } from '../api/cryptoApi';
import { CoinImage } from './CoinImage';
import { Star as StarIcon, Activity, BarChart3, TrendingUp, TrendingDown, Zap } from 'lucide-react';
import { memo } from 'react';

interface WatchlistCoinCardProps {
  coin: { id: string; name: string; symbol: string; image: string; current_price: number; price_change_percentage_24h: number; market_cap: number };
  onNavigate: (id: string) => void;
  onRemove: (e: React.MouseEvent, id: string) => void;
}

// ✅ GOOD: Memoized component with selector
const WatchlistCoinCard = memo(({ coin, onNavigate, onRemove }: WatchlistCoinCardProps) => {
  // ✅ GOOD: Selector for specific coin
  const livePrice = useStore(state => state.livePrices[coin.symbol.toLowerCase()]);
  const currentPrice = livePrice?.price || coin.current_price;
  const change = livePrice?.changePercent || coin.price_change_percentage_24h;

  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
      onClick={() => onNavigate(coin.id)}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="bg-white dark:bg-[#0f111a] p-4 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-900 transition-all cursor-pointer active:scale-[0.98]"
    >
      <div className="flex justify-between items-start mb-3 sm:mb-4">
        <div className="flex items-center min-w-0 flex-1">
          <CoinImage coinId={coin.id} src={coin.image} alt={coin.name} className="w-9 h-9 sm:w-10 sm:h-10 rounded-full mr-2 sm:mr-3 shadow-sm bg-white p-0.5 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5 sm:gap-2 truncate">
              <span className="truncate">{coin.name}</span>
              {livePrice && <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse flex-shrink-0"></span>}
            </h3>
            <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">{coin.symbol}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
          <button
            onClick={(e) => onRemove(e, coin.id)}
            className="text-yellow-500 hover:text-yellow-600 dark:text-yellow-400 dark:hover:text-yellow-300 focus:outline-none transition-colors p-1"
            title="Remove from watchlist"
          >
            <StarIcon className="h-5 w-5 sm:h-6 sm:w-6 fill-yellow-500 dark:fill-yellow-400" />
          </button>
          <span className={`inline-flex items-center px-2 py-1 rounded-md text-[10px] sm:text-xs font-bold ${change >= 0 ? 'bg-green-100/50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100/50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
            {change >= 0 ? <TrendingUp size={10} className="sm:w-3 sm:h-3 mr-0.5 sm:mr-1" /> : <TrendingDown size={10} className="sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />}
            {Math.abs(change).toFixed(2)}%
          </span>
        </div>
      </div>
      <div className="flex justify-between items-end gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[9px] sm:text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Price</p>
          <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white font-mono tracking-tight truncate">${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-[9px] sm:text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Market Cap</p>
          <p className="text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-300 tracking-tight">${(coin.market_cap / 1_000_000_000).toFixed(2)}B</p>
        </div>
      </div>
    </motion.div>
  );
});

WatchlistCoinCard.displayName = 'WatchlistCoinCard';

export const WatchlistView = () => {
  const navigate = useNavigate();
  const { watchlist, removeFromWatchlist } = useStore();
  const { isSignedIn } = useAuth();

  const handleRemoveFromWatchlist = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!isSignedIn) {
      return;
    }
    removeFromWatchlist(id);
  };

  const { data: watchedCoins, isLoading } = useQuery({
    queryKey: ['watchedCoins', watchlist],
    queryFn: () => fetchCoinsByIds(watchlist),
    enabled: watchlist.length > 0,
    staleTime: 1000 * 60 * 5, // 5 minutes - matches localStorage cache TTL
    gcTime: 1000 * 60 * 30, // Keep in memory for 30 minutes
  });

  // Show preview/CTA for unauthenticated users
  if (!isSignedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="bg-indigo-100 dark:bg-indigo-900/30 p-6 rounded-2xl mb-8"
        >
          <StarIcon size={48} className="text-indigo-600 dark:text-indigo-400" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter mb-3">Your Personal Watchlist</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-2 text-sm">
          Track your favorite cryptocurrencies and get real-time price updates all in one place.
        </p>
        <div className="mt-8 space-y-4 max-w-md">
          <div className="flex items-start gap-3 text-left">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
              <StarIcon size={18} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 dark:text-white text-sm">Save Your Favorites</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Star any coin from the market to add it to your watchlist</p>
            </div>
          </div>
          <div className="flex items-start gap-3 text-left">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
              <Activity size={18} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 dark:text-white text-sm">Live Price Updates</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Get real-time price changes and 24h performance metrics</p>
            </div>
          </div>
          <div className="flex items-start gap-3 text-left">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
              <BarChart3 size={18} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 dark:text-white text-sm">Quick Access</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">View detailed charts and news for all your tracked assets</p>
            </div>
          </div>
        </div>
        <div className="mt-10">
          <SignInButton mode="modal" appearance={clerkAppearance}>
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-6 py-3 bg-violet-50 dark:bg-violet-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 border border-violet-100 dark:border-violet-900/50"
            >
              <Zap size={16} className="text-indigo-600 dark:text-indigo-400" />
              <span>Sign In to Get Started</span>
            </motion.button>
          </SignInButton>
        </div>
      </div>
    );
  }

  if (watchlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="bg-gray-100 dark:bg-gray-800 p-4 rounded-full mb-4"
        >
          <StarIcon size={32} className="text-gray-400" />
        </motion.div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Your watchlist is empty</h3>
        <p className="text-gray-500 mt-2 max-w-sm">
          Go to the Market Overview and click the star icon next to any asset to track it here.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-40 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse"></div>
        ))}
      </div>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 pb-6">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white px-1">Your Watchlist</h2>
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6"
      >
        {watchedCoins?.map(coin => (
          <WatchlistCoinCard
            key={coin.id}
            coin={coin}
            onNavigate={(id) => navigate(`/coin/${id}`)}
            onRemove={handleRemoveFromWatchlist}
          />
        ))}
      </motion.div>
    </div>
  );
};

