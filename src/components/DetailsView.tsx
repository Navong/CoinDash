import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, ArrowDownRight, Trophy, BarChart3, DollarSign, Activity, Globe, Star } from 'lucide-react';
import { useStore } from '../store/useStore';
import { fetchCoinsByIds, fetchCoinNews, fetchCoinDescription } from '../api/cryptoApi';
import { CoinChart } from './CoinChart';
import { CoinImage } from './CoinImage';
import { Button } from './Button';
import { StatRow } from './StatRow';
import { NewsFeed } from './NewsFeed';
import { DescriptionSection } from './DescriptionSection';
import { useAuth, SignInButton } from '@clerk/clerk-react';
import { clerkAppearance } from '../config/clerkAppearance';

export const DetailsView = () => {
  const { coinId } = useParams<{ coinId: string }>();
  const navigate = useNavigate();
  const { watchlist, addToWatchlist, removeFromWatchlist } = useStore();
  const { isSignedIn } = useAuth();

  // Refactor: Fetch the specific coin details instead of relying on the page 1 list.
  // This fixes the bug where coins from page 2+ weren't found in DetailsView.
  // Market Statistics (market cap, supply, etc.) are cached for 10 minutes since they change less frequently
  // Real-time prices are updated via Binance WebSocket, so we can cache metadata longer
  const { data: coinData, isLoading: isCoinLoading } = useQuery({
    queryKey: ['coinDetail', coinId],
    queryFn: () => fetchCoinsByIds(coinId ? [coinId] : []),
    enabled: !!coinId,
    staleTime: 1000 * 60 * 10, // 10 minutes - market cap/supply data changes less frequently
    gcTime: 1000 * 60 * 30, // Keep in cache for 30 minutes for instant navigation
  });

  const coin = coinData?.[0];
  const isInWatchlist = coin ? watchlist.includes(coin.id) : false;

  // ✅ GOOD: Selector for specific coin
  const livePrice = useStore(state => coin ? state.livePrices[coin.symbol.toLowerCase()] : undefined);

  const handleWatchlistToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isSignedIn || !coin) {
      return;
    }
    if (isInWatchlist) {
      removeFromWatchlist(coin.id);
    } else {
      addToWatchlist(coin.id);
    }
  };

  // Fetch initial 5 news items
  const { data: initialNews, isLoading: isNewsLoading } = useQuery({
    queryKey: ['news', coin?.symbol, 'initial'],
    queryFn: () => fetchCoinNews(coin?.symbol || '', 3),
    enabled: !!coin?.symbol,
    staleTime: 1000 * 60 * 15
  });

  const { data: description, isLoading: isDescLoading } = useQuery({
    queryKey: ['coinDescription', coin?.id],
    queryFn: () => fetchCoinDescription(coin?.id || ''),
    enabled: !!coin?.id,
    staleTime: Infinity,
  });

  if (isCoinLoading) return (
    <div className="flex items-center justify-center h-96">
      <div className="flex flex-col items-center">
        <Activity className="w-12 h-12 text-indigo-500 animate-pulse mb-4" />
        <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Accessing Orderbook Data...</p>
      </div>
    </div>
  );

  if (!coin) return (
    <div className="text-center py-20">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white">Asset Registry Error</h3>
      <p className="text-gray-500 mt-2">Could not find details for the requested symbol.</p>
      <Button variant="outline" className="mt-6" onClick={() => navigate('/')}>Return to Market</Button>
    </div>
  );

  const currentPrice = livePrice?.price || coin.current_price;
  const priceChange = livePrice?.changePercent || coin.price_change_percentage_24h;
  const isPositive = priceChange >= 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-6">
      <nav className="flex items-center text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-6">
        <button onClick={() => navigate('/')} className="hover:text-indigo-500 transition-colors flex items-center">
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          TERMINAL
        </button>
        <span className="mx-3 opacity-30">/</span>
        <span className="text-gray-900 dark:text-white">{coin.name}</span>
      </nav>

      <div className="bg-white dark:bg-[#0f111a] rounded-2xl p-4 sm:p-6 md:p-8 shadow-sm border border-gray-200 dark:border-gray-800">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6 md:gap-8">
          <div className="flex items-center gap-3 sm:gap-4 md:gap-6">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <CoinImage coinId={coin.id} src={coin.image} alt={coin.name} className="w-16 h-16 sm:w-20 sm:h-20 rounded-full shadow-lg bg-white p-1" size="large" />
            </motion.div>
            <div>
              <div className="flex items-center gap-2 sm:gap-3 mb-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tighter">{coin.name}</h1>
                <span className="px-2 py-0.5 rounded-lg text-xs font-black bg-indigo-500 text-white uppercase tracking-widest">{coin.symbol}</span>
                {isSignedIn ? (
                  <button
                    onClick={handleWatchlistToggle}
                    className="text-gray-400 hover:text-yellow-500 dark:hover:text-yellow-400 focus:outline-none transition-colors p-1"
                    title={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
                  >
                    <Star
                      className={`h-5 w-5 sm:h-6 sm:w-6 transition-all ${isInWatchlist
                        ? 'fill-yellow-500 text-yellow-500 dark:fill-yellow-400 dark:text-yellow-400'
                        : ''
                        }`}
                    />
                  </button>
                ) : (
                  <SignInButton mode="modal" appearance={clerkAppearance}>
                    <button
                      className="text-gray-300 dark:text-gray-600 hover:text-gray-400 dark:hover:text-gray-500 focus:outline-none transition-colors p-1"
                      title="Sign in to add to watchlist"
                    >
                      <Star className="h-5 w-5 sm:h-6 sm:w-6" />
                    </button>
                  </SignInButton>
                )}
              </div>
              <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
                <span className="text-xs font-bold text-gray-400 flex items-center gap-1.5 uppercase tracking-widest">
                  <Trophy className="w-3.5 h-3.5 text-yellow-500" />
                  MKT Rank #{coin.market_cap_rank || 'N/A'}
                </span>
                {livePrice && (
                  <span className="inline-flex items-center text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded-md uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse" /> Live Feed
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tighter text-gray-900 dark:text-white font-mono">
              ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
            </span>
            <div className={`flex items-center mt-3 px-3 py-1.5 rounded-xl text-sm font-black tracking-tight ${isPositive ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}>
              {isPositive ? <ArrowUpRight className="w-4 h-4 mr-1.5" /> : <ArrowDownRight className="w-4 h-4 mr-1.5" />}
              {Math.abs(priceChange).toFixed(2)}% (24H)
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <CoinChart coinId={coin.id} symbol={coin.symbol} />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: '24h High', val: coin.high_24h, color: 'text-green-500' },
              { label: '24h Low', val: coin.low_24h, color: 'text-red-500' },
              { label: 'ATH', val: coin.ath, color: 'text-indigo-500' },
              { label: 'ATL', val: coin.atl, color: 'text-gray-500' }
            ].map(stat => (
              <div key={stat.label} className="bg-white dark:bg-[#0f111a] p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{stat.label}</p>
                <p className="font-mono text-sm font-bold text-gray-900 dark:text-white tracking-tighter">${stat.val.toLocaleString()}</p>
              </div>
            ))}
          </div>

          <NewsFeed news={initialNews || []} coinName={coin.name} isLoading={isNewsLoading} symbol={coin.symbol} />
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-[#0f111a] rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800 h-full">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-8 flex items-center gap-2">
              Market Statistics
              <BarChart3 className="w-5 h-5 text-indigo-500" />
            </h3>

            <div className="flex flex-col">
              <StatRow label="Market Cap" value={`$${(coin.market_cap / 1_000_000_000).toFixed(2)}B`} icon={DollarSign} />
              <StatRow label="Total Volume" value={`$${(coin.total_volume / 1_000_000_000).toFixed(2)}B`} icon={Activity} />
              <StatRow label="Circulating Supply" value={`${(coin.circulating_supply / 1_000_000).toFixed(2)}M`} subValue={coin.symbol.toUpperCase()} icon={Globe} />
              <StatRow label="Price Change (24h)" value={`$${coin.price_change_24h.toFixed(4)}`} icon={Activity} />
            </div>

            <DescriptionSection description={description} coinName={coin.name} isLoading={isDescLoading} />
          </div>
        </div>
      </div>
    </div>
  );
};

