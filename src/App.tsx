import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Routes, Route, Navigate, useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { SignIn, SignUp, SignInButton } from '@clerk/clerk-react';
import { UserButton, useAuth } from '@clerk/clerk-react';
import { clerkAppearance } from './config/clerkAppearance';
import { useClerkDataSync } from './hooks/useClerkDataSync';
import { Dashboard } from './components/Dashboard';
import { CoinChart } from './components/CoinChart';
import { Portfolio } from './components/Portfolio';
import { Button } from './components/Button';
import { useStore } from './store/useStore';
import { fetchCoinsByIds, fetchCoinNews, fetchCoinDescription } from './api/cryptoApi';
import { useBinanceWebSocket } from './hooks/useBinanceWebSocket';
import { useSessionTimeout } from './hooks/useSessionTimeout';
import { CoinImage } from './components/CoinImage';
import { Moon, Sun, ArrowLeft, TrendingUp, TrendingDown, DollarSign, Activity, BarChart3, Trophy, ArrowUpRight, ArrowDownRight, Globe, Newspaper, Clock, ChevronDown, ChevronUp, Star as StarIcon, ArrowRight, Zap, Coins, LayoutDashboard, Star, PieChart, Menu, X } from 'lucide-react';

// Animation Variants
const pageVariants = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -10, scale: 0.98 },
};

const PageTransition = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <motion.div
    initial="initial"
    animate="animate"
    exit="exit"
    variants={pageVariants}
    transition={{ duration: 0.3, ease: "easeOut" }}
    className={`h-full ${className}`}
  >
    {children}
  </motion.div>
);

const Header = () => {
  const { theme, toggleTheme } = useStore();
  const { isSignedIn } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Market Overview', icon: LayoutDashboard },
    { path: '/watchlist', label: 'Watchlist', icon: Star },
    { path: '/portfolio', label: 'Portfolio', icon: PieChart },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-30 h-16 flex items-center justify-between gap-4 px-4 sm:px-6 bg-white dark:bg-gray-950/50 border-b border-gray-200 dark:border-gray-800 backdrop-blur-sm bg-white/95 dark:bg-gray-950/95">
        <div className="flex items-center gap-4 sm:gap-6 flex-1 min-w-0">
          <Link to="/" className="flex items-center hover:opacity-80 transition-opacity flex-shrink-0">
            <Coins className="h-7 w-7 sm:h-8 sm:w-8 text-indigo-600 mr-2" />
            <span className="text-lg sm:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-400">
              CoinDash
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || (item.path === '/' && location.pathname.startsWith('/coin'));

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }
                  `}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2.5 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            <motion.div
              animate={{ rotate: mobileMenuOpen ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </motion.div>
          </button>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          {!isSignedIn ? (
            <SignInButton mode="modal" appearance={clerkAppearance}>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-4 py-2.5 bg-violet-50 dark:bg-violet-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-semibold shadow-sm hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 border border-violet-100 dark:border-violet-900/50"
              >
                <Zap size={14} className="text-indigo-600 dark:text-indigo-400" />
                <span className="hidden sm:inline tracking-tight">Sign In</span>
              </motion.button>
            </SignInButton>
          ) : (
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-9 h-9",
                }
              }}
            />
          )}
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ rotate: 15 }}
            onClick={toggleTheme}
            className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </motion.button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fixed top-16 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-lg md:hidden"
            >
              <nav className="p-3 space-y-1">
                {navItems.map((item, index) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path || (item.path === '/' && location.pathname.startsWith('/coin'));

                  return (
                    <motion.div
                      key={item.path}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.2 }}
                    >
                      <Link
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`
                          flex items-center gap-3 px-4 py-3.5 rounded-xl text-base font-medium transition-all active:scale-[0.98]
                          touch-manipulation
                          ${isActive
                            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400 shadow-sm'
                            : 'text-gray-700 dark:text-gray-300 active:bg-gray-100 dark:active:bg-gray-800'
                          }
                        `}
                      >
                        <div className={`
                          p-2 rounded-lg transition-colors
                          ${isActive
                            ? 'bg-indigo-100 dark:bg-indigo-900/40'
                            : 'bg-gray-100 dark:bg-gray-800'
                          }
                        `}>
                          <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400'}`} />
                        </div>
                        <span className="flex-1">{item.label}</span>
                        {isActive && (
                          <motion.div
                            layoutId="activeIndicator"
                            className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400"
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          />
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

const WatchlistView = () => {
  const navigate = useNavigate();
  const { watchlist, livePrices } = useStore();
  const { isSignedIn } = useAuth();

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

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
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
        {watchedCoins?.map(coin => {
          const liveData = livePrices[coin.symbol.toLowerCase()];
          const currentPrice = liveData?.price || coin.current_price;
          const change = liveData?.changePercent || coin.price_change_percentage_24h;

          return (
            <motion.div
              key={coin.id}
              variants={item}
              onClick={() => navigate(`/coin/${coin.id}`)}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="bg-white dark:bg-[#0f111a] p-4 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-900 transition-all cursor-pointer active:scale-[0.98]"
            >
              <div className="flex justify-between items-start mb-3 sm:mb-4">
                <div className="flex items-center min-w-0 flex-1">
                  <CoinImage coinId={coin.id} src={coin.image} alt={coin.name} className="w-9 h-9 sm:w-10 sm:h-10 rounded-full mr-2 sm:mr-3 shadow-sm bg-white p-0.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5 sm:gap-2 truncate">
                      <span className="truncate">{coin.name}</span>
                      {liveData && <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse flex-shrink-0"></span>}
                    </h3>
                    <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">{coin.symbol}</span>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2 py-1 rounded-md text-[10px] sm:text-xs font-bold flex-shrink-0 ml-2 ${change >= 0 ? 'bg-green-100/50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100/50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
                  {change >= 0 ? <TrendingUp size={10} className="sm:w-3 sm:h-3 mr-0.5 sm:mr-1" /> : <TrendingDown size={10} className="sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />}
                  {Math.abs(change).toFixed(2)}%
                </span>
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
        })}
      </motion.div>
    </div>
  );
};

const StatRow = ({ label, value, icon: Icon, subValue }: { label: string, value: string, icon: React.ElementType, subValue?: string }) => (
  <div className="flex items-center justify-between py-4 border-b border-gray-100 dark:border-gray-800 last:border-0">
    <div className="flex items-center text-gray-500 dark:text-gray-400">
      <div className="p-2 bg-gray-50 dark:bg-gray-900/50 rounded-lg mr-3">
        <Icon size={16} className="text-indigo-500" />
      </div>
      <span className="text-sm font-bold tracking-tight">{label}</span>
    </div>
    <div className="text-right">
      <span className="block text-sm font-bold text-gray-900 dark:text-white tracking-tight">{value}</span>
      {subValue && <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{subValue}</span>}
    </div>
  </div>
);

const NewsTimelineItem = ({ article }: { article: any }) => {
  const timeAgo = (timestamp: number) => {
    const seconds = Math.floor((new Date().getTime() / 1000) - timestamp);
    if (seconds < 60) return "Just now";
    if (seconds < 3600) return Math.floor(seconds / 60) + "m ago";
    if (seconds < 86400) return Math.floor(seconds / 3600) + "h ago";
    return Math.floor(seconds / 86400) + "d ago";
  };

  return (
    <div className="relative pl-6 pb-2 group">
      <div className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-800 group-hover:bg-indigo-500 group-hover:scale-110 transition-all"></div>

      <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-1.5">
        <Clock size={10} />
        {timeAgo(article.published_on)}
      </div>

      <div className="mb-3">
        <a href={article.url} target="_blank" rel="noopener noreferrer" className="block group/news-link">
          <h5 className="font-bold text-gray-900 dark:text-white group-hover/news-link:text-indigo-600 dark:group-hover/news-link:text-indigo-400 transition-colors leading-snug text-sm">
            {article.title}
          </h5>
          <p className="text-gray-500 dark:text-gray-400 mt-1.5 text-xs leading-relaxed line-clamp-2 overflow-hidden">
            {article.body}
          </p>
        </a>
      </div>

      <div className="flex items-center">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-800 uppercase tracking-wider">
          {article.source_info.img ? (
            <img src={article.source_info.img} alt="" className="w-3 h-3 rounded-full" />
          ) : (
            <Globe size={10} className="text-indigo-500" />
          )}
          {article.source_info.name}
        </span>
      </div>
    </div>
  );
};

const NewsFeed = ({ news, coinName, isLoading, symbol }: { news: any[], coinName: string, isLoading: boolean, symbol?: string }) => {
  const [accumulatedNews, setAccumulatedNews] = useState<any[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // Reset accumulated news when news prop changes (coin switch)
  useEffect(() => {
    if (news && news.length > 0) {
      setAccumulatedNews(news);
      setHasMore(true);
    } else {
      setAccumulatedNews([]);
      setHasMore(false);
    }
  }, [news]);

  const handleLoadMore = async () => {
    if (!symbol || isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    try {
      // Fetch next 5 items
      const nextNews = await fetchCoinNews(symbol, 5);

      if (nextNews && nextNews.length > 0) {
        // Deduplicate by article ID
        const existingIds = new Set(accumulatedNews.map(a => a.id));
        const newArticles = nextNews.filter(a => !existingIds.has(a.id));

        if (newArticles.length > 0) {
          setAccumulatedNews(prev => [...prev, ...newArticles]);
        } else {
          // No new articles, might have reached the end
          setHasMore(false);
        }
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Failed to load more news:', error);
      setHasMore(false);
    } finally {
      setIsLoadingMore(false);
    }
  };

  if (isLoading && accumulatedNews.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0f111a] rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800 space-y-6">
        <div className="h-6 w-1/3 bg-gray-100 dark:bg-gray-800 rounded animate-pulse"></div>
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="h-full w-0.5 bg-gray-100 dark:bg-gray-800"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/4 bg-gray-100 dark:bg-gray-800 rounded animate-pulse"></div>
                <div className="h-4 w-full bg-gray-100 dark:bg-gray-800 rounded animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (accumulatedNews.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0f111a] rounded-2xl p-8 shadow-sm border border-gray-200 dark:border-gray-800 text-center">
        <Newspaper className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
        <p className="text-gray-500 dark:text-gray-400">No recent news for {coinName}</p>
      </div>
    );
  }

  const grouped: Record<string, any[]> = {};
  accumulatedNews.forEach(article => {
    const date = new Date(article.published_on * 1000);
    let key = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const today = new Date().toDateString();
    if (date.toDateString() === today) key = 'Today';

    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(article);
  });

  return (
    <div className="bg-white dark:bg-[#0f111a] rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
        Recent Intelligence
        <Newspaper size={18} className="text-indigo-500" />
      </h3>

      <div className="space-y-8">
        {Object.entries(grouped).map(([label, articles]) => (
          <div key={label}>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500 mb-4">{label}</h4>
            <div className="relative border-l-2 border-gray-100 dark:border-gray-800 ml-1.5 space-y-8 pb-1">
              {articles.map(article => (
                <NewsTimelineItem key={article.id} article={article} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
          <div className="flex justify-center">
            <button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="group inline-flex items-center gap-2 text-gray-900 dark:text-white hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
            >
              {isLoadingMore ? 'Loading...' : 'Read More Intelligence'}
              {!isLoadingMore && <ArrowRight size={14} className="transition-transform group-hover:translate-x-1 text-gray-900 dark:text-white" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const DescriptionSection = ({ description, coinName, isLoading }: { description?: string, coinName: string, isLoading: boolean }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (isLoading) return <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 animate-pulse h-20"></div>;

  const stripHtml = (html: string) => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const cleanText = description ? stripHtml(description) : `Real-time fundamental data for ${coinName} is being aggregated from global liquidity pools.`;
  const isLong = cleanText.length > 200;
  const displayText = isExpanded ? cleanText : (isLong ? cleanText.slice(0, 200) + '...' : cleanText);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
      <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Fundamental Note</h4>
        <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
          {displayText}
        </p>
        {isLong && (
          <button onClick={() => setIsExpanded(!isExpanded)} className="mt-2 text-[10px] font-bold text-indigo-500 hover:text-indigo-600 uppercase tracking-widest flex items-center gap-1">
            {isExpanded ? 'Compress' : 'Expand'} {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        )}
      </div>
    </motion.div>
  );
};

const DetailsView = () => {
  const { coinId } = useParams<{ coinId: string }>();
  const navigate = useNavigate();
  const { livePrices } = useStore();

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

  const liveData = livePrices[coin.symbol.toLowerCase()];
  const currentPrice = liveData?.price || coin.current_price;
  const priceChange = liveData?.changePercent || coin.price_change_percentage_24h;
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
              </div>
              <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
                <span className="text-xs font-bold text-gray-400 flex items-center gap-1.5 uppercase tracking-widest">
                  <Trophy className="w-3.5 h-3.5 text-yellow-500" />
                  MKT Rank #{coin.market_cap_rank || 'N/A'}
                </span>
                {liveData && (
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

function App() {
  const { theme } = useStore();
  const location = useLocation();

  // Sync data with Clerk user metadata
  useClerkDataSync();

  useBinanceWebSocket();

  // Automatically end the auth session after a period of inactivity.
  // Currently set to 1 minute for quick testing; increase in production.
  useSessionTimeout(15 * 60 * 1000);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans">
      <Header />
      <main className="flex-1 px-4 md:px-10 pt-6 md:pt-10 pb-6 md:pb-10 scroll-smooth mt-16">
        <div className="max-w-7xl mx-auto h-full">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={
                <PageTransition key="dashboard">
                  <div className="mb-10">
                    <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">Market Intelligence</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 font-bold text-sm uppercase tracking-widest">Global Asset Terminal • Real-Time Order Flow</p>
                  </div>
                  <Dashboard />
                </PageTransition>
              } />
              <Route path="/watchlist" element={
                <PageTransition key="watchlist">
                  <WatchlistView />
                </PageTransition>
              } />
              <Route path="/portfolio" element={
                <PageTransition key="portfolio">
                  <div className="mb-10">
                    <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">Strategy Vault</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 font-bold text-sm uppercase tracking-widest">Aggregate Position Management</p>
                  </div>
                  <Portfolio />
                </PageTransition>
              } />
              <Route path="/coin/:coinId" element={
                <PageTransition key="details">
                  <DetailsView />
                </PageTransition>
              } />
              <Route path="/sign-in/*" element={
                <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4">
                  <SignIn
                    routing="path"
                    path="/sign-in"
                    signUpUrl="/sign-up"
                    appearance={clerkAppearance}
                  />
                </div>
              } />
              <Route path="/sign-up/*" element={
                <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4">
                  <SignUp
                    routing="path"
                    path="/sign-up"
                    signInUrl="/sign-in"
                    appearance={clerkAppearance}
                  />
                </div>
              } />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default App;