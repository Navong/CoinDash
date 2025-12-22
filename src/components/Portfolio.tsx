import React, { useState, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useAuth, SignInButton } from '@clerk/clerk-react';
import { clerkAppearance } from '../config/clerkAppearance';
import { useStore } from '../store/useStore';
import { fetchCoinsByIds, fetchCoins } from '../api/cryptoApi';
import { CoinImage } from './CoinImage';
import type { Coin } from '../types';
import { Button } from './Button';
import { Plus, Trash2, TrendingUp, TrendingDown, Wallet, Search, X, Zap, BarChart3 } from 'lucide-react';

const PortfolioCard = ({ title, value, subValue, type = 'neutral' }: { title: string, value: string, subValue?: string, type?: 'positive' | 'negative' | 'neutral' }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 p-4 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden"
    >
        <div className="relative z-10">
            <h3 className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5 sm:mb-2">{title}</h3>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white break-words">{value}</p>
            {subValue && (
                <div className={`flex items-center mt-1.5 sm:mt-2 text-xs sm:text-sm font-medium ${type === 'positive' ? 'text-green-600 dark:text-green-400' :
                    type === 'negative' ? 'text-red-600 dark:text-red-400' :
                        'text-gray-600 dark:text-gray-400'
                    }`}>
                    {type === 'positive' && <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" />}
                    {type === 'negative' && <TrendingDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" />}
                    {subValue}
                </div>
            )}
        </div>
        {/* Decorative background element */}
        <div className={`absolute -right-4 -bottom-4 w-20 h-20 sm:w-24 sm:h-24 rounded-full opacity-10 ${type === 'positive' ? 'bg-green-500' : type === 'negative' ? 'bg-red-500' : 'bg-indigo-500'
            }`} />
    </motion.div>
);

const AddAssetModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    const { addToPortfolio } = useStore();
    const [step, setStep] = useState(1);
    const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);
    const [amount, setAmount] = useState('');
    const [price, setPrice] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch coins for selection list (Top 100)
    const { data: allCoins } = useQuery({
        queryKey: ['coins', 1],
        queryFn: () => fetchCoins(1, 100),
        staleTime: 1000 * 60 * 5 // Cache for 5 mins
    });

    const filteredCoins = allCoins?.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelectCoin = (coin: Coin) => {
        setSelectedCoin(coin);
        setPrice(coin.current_price.toString());
        setStep(2);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedCoin && amount && price) {
            addToPortfolio({
                coinId: selectedCoin.id,
                amount: parseFloat(amount),
                avgBuyPrice: parseFloat(price)
            });
            resetAndClose();
        }
    };

    const resetAndClose = () => {
        setStep(1);
        setSelectedCoin(null);
        setAmount('');
        setPrice('');
        setSearchTerm('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full overflow-hidden flex flex-col max-h-[90vh]"
            >
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                        {step === 1 ? 'Select Asset' : 'Add Transaction'}
                    </h2>
                    <button onClick={resetAndClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                        <X size={20} />
                    </button>
                </div>

                {step === 1 ? (
                    <div className="flex-1 overflow-hidden flex flex-col">
                        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search coins..."
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:text-white"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    autoFocus
                                />
                            </div>
                        </div>
                        <div className="overflow-y-auto flex-1 p-2">
                            {filteredCoins?.map(coin => (
                                <div
                                    key={coin.id}
                                    onClick={() => handleSelectCoin(coin)}
                                    className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl cursor-pointer transition-colors"
                                >
                                    <CoinImage coinId={coin.id} src={coin.image} alt={coin.name} className="w-8 h-8 rounded-full mr-3" />
                                    <div>
                                        <div className="font-medium text-gray-900 dark:text-white">{coin.name}</div>
                                        <div className="text-xs text-gray-500 uppercase">{coin.symbol}</div>
                                    </div>
                                    <div className="ml-auto text-sm font-medium text-gray-900 dark:text-white">
                                        ${coin.current_price.toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="flex items-center mb-6 bg-gray-50 dark:bg-gray-700/30 p-3 rounded-xl">
                            <img src={selectedCoin?.image} alt="" className="w-10 h-10 rounded-full mr-3" />
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white">{selectedCoin?.name}</h3>
                                <p className="text-sm text-gray-500">Current Price: ${selectedCoin?.current_price.toLocaleString()}</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity Bought</label>
                            <input
                                type="number"
                                step="any"
                                required
                                className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:text-white"
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                autoFocus
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Buy Price per Coin ($)</label>
                            <input
                                type="number"
                                step="any"
                                required
                                className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:text-white"
                                placeholder="0.00"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                            />
                        </div>

                        <div className="pt-4 flex gap-3">
                            <Button type="button" variant="ghost" onClick={() => setStep(1)} className="flex-1">Back</Button>
                            <Button type="submit" className="flex-1">Add Asset</Button>
                        </div>
                    </form>
                )}
            </motion.div>
        </div>
    );
};

// ✅ GOOD: Memoized component for portfolio items
const PortfolioItemRow = memo(({ item, coin, onNavigate, onRemove }: {
    item: { coinId: string; amount: number; avgBuyPrice: number };
    coin?: { id: string; name: string; symbol: string; image: string; current_price: number; market_cap: number };
    onNavigate: (id: string) => void;
    onRemove: (id: string) => void;
}) => {
    // ✅ GOOD: Selector for specific coin
    const livePrice = coin ? useStore(state => state.livePrices[coin.symbol.toLowerCase()]) : undefined;
    const currentPrice = livePrice?.price || coin?.current_price || 0;
    const currentValue = item.amount * currentPrice;
    const totalCost = item.amount * item.avgBuyPrice;
    const profitLoss = currentValue - totalCost;
    const profitLossPercent = totalCost > 0 ? (profitLoss / totalCost) * 100 : 0;

    return (
        <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
            <td className="px-6 py-4 whitespace-nowrap cursor-pointer" onClick={() => onNavigate(item.coinId)}>
                <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                        {coin ? (
                            <CoinImage coinId={coin.id} src={coin.image} alt={coin.name} className="h-10 w-10 rounded-full" />
                        ) : (
                            <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700" />
                        )}
                    </div>
                    <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {coin?.name || 'Loading...'}
                        </div>
                        <div className="text-sm text-gray-500 uppercase">{coin?.symbol}</div>
                    </div>
                </div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900 dark:text-white">
                ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 })}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                    ${currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500 dark:text-gray-400">
                {item.amount.toLocaleString()} {coin?.symbol.toUpperCase()}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500 dark:text-gray-400">
                ${item.avgBuyPrice.toLocaleString()}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${profitLoss >= 0
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                    {profitLoss >= 0 ? '+' : ''}${profitLoss.toLocaleString(undefined, { maximumFractionDigits: 2 })} ({profitLossPercent.toFixed(2)}%)
                </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                    onClick={() => onRemove(item.coinId)}
                    className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Remove Asset"
                >
                    <Trash2 size={18} />
                </button>
            </td>
        </tr>
    );
});

PortfolioItemRow.displayName = 'PortfolioItemRow';

export const Portfolio = () => {
    const navigate = useNavigate();
    const { portfolio, removeFromPortfolio } = useStore();
    // ✅ GOOD: Selector for all live prices (needed for totals calculation)
    const livePrices = useStore(state => state.livePrices);
    const { isSignedIn } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Fetch initial data for coins in portfolio
    const { data: coinsData } = useQuery({
        queryKey: ['portfolioCoins', portfolio.map(p => p.coinId).join(',')],
        queryFn: () => fetchCoinsByIds(portfolio.map(p => p.coinId)),
        enabled: portfolio.length > 0,
        staleTime: 1000 * 60 * 5, // 5 minutes - matches localStorage cache TTL
        gcTime: 1000 * 60 * 30, // Keep in memory for 30 minutes
    });

    // Calculate totals with live prices
    const portfolioWithData = portfolio.map(item => {
        const coin = coinsData?.find(c => c.id === item.coinId);
        
        // ✅ GOOD: Use live price if available, fallback to coin price
        const liveData = coin ? livePrices[coin.symbol.toLowerCase()] : null;
        const currentPrice = liveData?.price || coin?.current_price || 0;

        const currentValue = item.amount * currentPrice;
        const totalCost = item.amount * item.avgBuyPrice;
        const profitLoss = currentValue - totalCost;
        const profitLossPercent = totalCost > 0 ? (profitLoss / totalCost) * 100 : 0;

        return {
            ...item,
            coin,
            currentPrice,
            currentValue,
            totalCost,
            profitLoss,
            profitLossPercent
        };
    });

    const totalBalance = portfolioWithData.reduce((acc, item) => acc + item.currentValue, 0);
    const totalCost = portfolioWithData.reduce((acc, item) => acc + item.totalCost, 0);
    const totalProfit = totalBalance - totalCost;
    const totalProfitPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

    const bestPerformer = portfolioWithData.reduce((prev, current) =>
        (prev.profitLossPercent > current.profitLossPercent) ? prev : current
        , portfolioWithData[0]);

    // Show preview/CTA for unauthenticated users
    if (!isSignedIn) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="w-24 h-24 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-8"
                >
                    <Wallet size={48} className="text-indigo-600 dark:text-indigo-400" />
                </motion.div>
                <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter mb-3">Strategy Vault</h2>
                <p className="text-gray-500 dark:text-gray-400 max-w-md mb-2 text-sm">
                    Track your crypto investments, monitor profits and losses, and view real-time value updates all in one place.
                </p>
                <div className="mt-8 space-y-4 max-w-md">
                    <div className="flex items-start gap-3 text-left">
                        <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                            <Wallet size={18} className="text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 dark:text-white text-sm">Track Holdings</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Add your crypto assets and track their current value</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-left">
                        <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                            <TrendingUp size={18} className="text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 dark:text-white text-sm">Profit & Loss</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Monitor your gains and losses with real-time calculations</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-left">
                        <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                            <BarChart3 size={18} className="text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 dark:text-white text-sm">Portfolio Analytics</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">View total balance, best performers, and detailed metrics</p>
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

    if (portfolio.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6"
                >
                    <Wallet className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                </motion.div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Start Your Portfolio</h2>
                <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">
                    Track your crypto investments, monitor profits and losses, and view real-time value updates all in one place.
                </p>
                <Button size="lg" onClick={() => setIsModalOpen(true)}>
                    <Plus className="w-5 h-5 mr-2" /> Add Your First Asset
                </Button>
                <AddAssetModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
            </div>
        );
    }

    return (
        <div className="space-y-4 sm:space-y-6 md:space-y-8">
            {/* Header Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
                <PortfolioCard
                    title="Total Balance"
                    value={`$${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    subValue="Current Value"
                />
                <PortfolioCard
                    title="Total Profit / Loss"
                    value={`${totalProfit >= 0 ? '+' : ''}$${Math.abs(totalProfit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    subValue={`${totalProfitPercent.toFixed(2)}%`}
                    type={totalProfit >= 0 ? 'positive' : 'negative'}
                />
                {bestPerformer && (
                    <PortfolioCard
                        title="Best Performer"
                        value={bestPerformer.coin?.name || 'Unknown'}
                        subValue={`+${bestPerformer.profitLossPercent.toFixed(2)}%`}
                        type="positive"
                    />
                )}
            </div>

            {/* Assets Table */}
            <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-4 sm:p-5 md:p-6 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Your Assets</h3>
                    <Button size="sm" onClick={() => setIsModalOpen(true)} className="w-full sm:w-auto">
                        <Plus className="w-4 h-4 mr-2" /> <span className="sm:inline">Add Asset</span>
                    </Button>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-3 p-3 sm:p-4">
                    {portfolioWithData.map((item) => (
                        <div
                            key={item.coinId}
                            className={`
                                bg-white dark:bg-[#0f111a] rounded-xl border shadow-sm transition-all
                                ${item.profitLoss >= 0
                                    ? 'border-green-200 dark:border-green-900/30'
                                    : 'border-red-200 dark:border-red-900/30'
                                }
                                active:scale-[0.98]
                            `}
                        >
                            {/* Header Section */}
                            <div className="p-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                                <div className="flex items-start justify-between">
                                    <div
                                        onClick={() => navigate(`/coin/${item.coinId}`)}
                                        className="flex items-center flex-1 min-w-0 cursor-pointer"
                                    >
                                        <div className="flex-shrink-0 h-14 w-14 relative">
                                            {item.coin ? (
                                                <CoinImage coinId={item.coin.id} src={item.coin.image} alt={item.coin.name} className="h-14 w-14 rounded-full" />
                                            ) : (
                                                <div className="h-14 w-14 rounded-full bg-gray-200 dark:bg-gray-700" />
                                            )}
                                            {item.profitLoss >= 0 ? (
                                                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-[#0f111a] flex items-center justify-center">
                                                    <TrendingUp size={10} className="text-white" />
                                                </div>
                                            ) : (
                                                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full border-2 border-white dark:border-[#0f111a] flex items-center justify-center">
                                                    <TrendingDown size={10} className="text-white" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="ml-3 min-w-0 flex-1">
                                            <div className="text-base font-bold text-gray-900 dark:text-white truncate">
                                                {item.coin?.name || 'Loading...'}
                                            </div>
                                            <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-0.5">
                                                {item.coin?.symbol}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            removeFromPortfolio(item.coinId);
                                        }}
                                        className="text-gray-400 hover:text-red-500 active:text-red-600 transition-colors p-2 -mr-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 flex-shrink-0 touch-manipulation"
                                        title="Remove Asset"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Main Stats Section */}
                            <div className="p-4 space-y-4">
                                {/* Balance & Profit/Loss - Prominent */}
                                <div className="space-y-2">
                                    <div className="flex items-baseline justify-between">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Balance</span>
                                        <span className="text-xl font-black text-gray-900 dark:text-white font-mono tracking-tight">
                                            ${item.currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Profit/Loss</span>
                                        <div className="flex items-center gap-2">
                                            {item.profitLoss >= 0 ? (
                                                <TrendingUp size={14} className="text-green-500" />
                                            ) : (
                                                <TrendingDown size={14} className="text-red-500" />
                                            )}
                                            <span className={`text-base font-black ${item.profitLoss >= 0
                                                ? 'text-green-600 dark:text-green-400'
                                                : 'text-red-600 dark:text-red-400'
                                                }`}>
                                                {item.profitLoss >= 0 ? '+' : ''}${Math.abs(item.profitLoss).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    </div>
                                    <div className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold ${item.profitLoss >= 0
                                        ? 'bg-green-100/50 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                                        : 'bg-red-100/50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                                        }`}>
                                        {item.profitLossPercent >= 0 ? '+' : ''}{item.profitLossPercent.toFixed(2)}%
                                    </div>
                                </div>

                                {/* Secondary Stats Grid */}
                                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100 dark:border-gray-800">
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Current Price</p>
                                        <p className="text-sm font-bold text-gray-900 dark:text-white font-mono">
                                            ${item.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Avg Buy Price</p>
                                        <p className="text-sm font-bold text-gray-900 dark:text-white font-mono">
                                            ${item.avgBuyPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                                        </p>
                                    </div>
                                </div>

                                {/* Holdings */}
                                <div className="pt-3 border-t border-gray-100 dark:border-gray-800">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Holdings</p>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                                        {item.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })} {item.coin?.symbol.toUpperCase()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-900/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asset</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Holdings</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Buy</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Profit/Loss</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {portfolioWithData.map((item) => (
                                <PortfolioItemRow
                                    key={item.coinId}
                                    item={item}
                                    coin={item.coin}
                                    onNavigate={(id) => navigate(`/coin/${id}`)}
                                    onRemove={removeFromPortfolio}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <AddAssetModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    );
};