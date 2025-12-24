import type { Coin, ChartDataPoint, NewsArticle } from '../types';
import { getCachedCoins, setCachedCoins, getCachedPage, setCachedPage } from '../utils/coinCache';

const BASE_URL = 'https://api.coingecko.com/api/v3';

// CoinGecko API key from environment variable
// Documentation: https://docs.coingecko.com/v3.0.1/reference/authentication
// 
// ⚠️ SECURITY WARNING: In client-side applications, API keys are always visible in:
// - Browser network tab
// - Browser history
// - Server logs (if requests pass through proxies)
// - Referrer headers
//
// For production applications, consider:
// 1. Using a backend proxy to hide the API key
// 2. Using CoinGecko's API key restrictions (if available)
// 3. Monitoring API usage for abuse
// 4. Using Demo API keys only for development/testing
//
// CoinGecko Demo API keys are designed for development use.
// For production, use a backend service to proxy requests.
const COINGECKO_API_KEY = typeof window !== 'undefined'
    ? import.meta.env.VITE_COINGECKO_API_KEY
    : undefined;

// Helper to add API key to URL as query parameter
// Using query parameter method to avoid CORS preflight issues in browser
// Documentation: https://docs.coingecko.com/v3.0.1/reference/authentication
//
// Note: This exposes the API key in the URL. For production, use a backend proxy.
const addApiKeyToUrl = (url: string): string => {
    if (!COINGECKO_API_KEY) {
        return url;
    }

    // Add API key as query parameter (works better for browser-based apps)
    // Alternative: header method `x-cg-demo-api-key` can cause CORS preflight issues
    // ⚠️ Security: API key will be visible in browser network tab and URLs
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}x_cg_demo_api_key=${COINGECKO_API_KEY}`;
};

// Helper to handle API errors (CoinGecko rate limits are strict)
// Automatically includes API key authentication via query parameter
const fetchWithRetry = async (url: string, retries = 3): Promise<any> => {
    try {
        // Add API key to URL (query parameter method avoids CORS preflight)
        const authenticatedUrl = addApiKeyToUrl(url);

        const response = await fetch(authenticatedUrl, {
            method: 'GET',
            // Don't set custom headers to avoid CORS preflight issues
            // API key is in URL query parameter instead
        });

        if (!response.ok) {
            if (response.status === 429 && retries > 0) {
                // Simple backoff for rate limit errors
                await new Promise(res => setTimeout(res, 2000));
                return fetchWithRetry(url, retries - 1);
            }
            throw new Error(`API Error: ${response.statusText}`);
        }
        return response.json();
    } catch (error) {
        throw error;
    }
};

/**
 * Gets coin image URL from public CDN using CoinGecko coin ID
 * Uses coin-logos CDN: https://cdn.jsdelivr.net/gh/simplr-sh/coin-logos/images/{coinId}/{size}.png
 * This doesn't require any API calls - just constructs the URL
 * Note: Binance API doesn't provide coin images, so we use this CDN as an alternative
 */
export const getCoinImageUrl = (coinId: string, size: 'small' | 'large' | 'standard' | 'thumb' = 'small'): string => {
    return `https://cdn.jsdelivr.net/gh/simplr-sh/coin-logos/images/${coinId}/${size}.png`;
};

export const fetchCoins = async (page: number = 1, perPage: number = 100): Promise<Coin[]> => {
    // Note: Binance API doesn't provide:
    // - Coin images/logos
    // - Market cap and rank
    // - ATH/ATL data
    // - Supply information
    // So we still need CoinGecko API for complete coin data
    // The images in the response are from CoinGecko's CDN (no separate API call needed)

    // Check cache for this specific page first
    const cachedPage = getCachedPage(page, perPage, 1000 * 60 * 5); // 5 min TTL
    if (cachedPage) {
        return cachedPage;
    }

    // Cache miss - fetch from API
    console.log(`❌ Cache MISS: Page ${page} - fetching from API...`);
    const url = `${BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=true&price_change_percentage=1h,24h,7d`;

    let coins: Coin[] = [];
    try {
        coins = await fetchWithRetry(url);

        // Cache both the full page and individual coins
        if (Array.isArray(coins)) {
            // Cache the full page result
            setCachedPage(page, perPage, coins, 1000 * 60 * 5);
            // Also cache individual coins for use in watchlist/portfolio/details
            setCachedCoins(coins, 1000 * 60 * 5);
        }
    } catch (error) {
        console.error('Failed to fetch coins from API:', error);
        throw error;
    }

    return coins;
};

export const fetchCoinsByIds = async (ids: string[]): Promise<Coin[]> => {
    if (ids.length === 0) return [];

    // Check cache first
    const { cached, missing } = getCachedCoins(ids, 1000 * 60 * 5); // 5 min TTL for market data

    // If all coins are cached, return them
    if (missing.length === 0) {
        return ids.map(id => cached[id]).filter(Boolean) as Coin[];
    }

    // Fetch only missing coins from API
    if (missing.length > 0) {
        console.log(`❌ Cache MISS: ${missing.length} coins - fetching from API: ${missing.join(', ')}`);
    }
    const encodedIds = missing.map(id => encodeURIComponent(id)).join(',');
    const url = `${BASE_URL}/coins/markets?vs_currency=usd&ids=${encodedIds}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`;

    let fetchedCoins: Coin[] = [];
    try {
        fetchedCoins = await fetchWithRetry(url);

        // Cache the newly fetched coins
        if (Array.isArray(fetchedCoins)) {
            setCachedCoins(fetchedCoins, 1000 * 60 * 5); // 5 min TTL
        }
    } catch (error) {
        console.error('Failed to fetch coins from API:', error);
        // If API fails, return cached data if available
        if (Object.keys(cached).length > 0) {
            return ids.map(id => cached[id]).filter(Boolean) as Coin[];
        }
        throw error;
    }

    // Combine cached and fetched coins, maintaining order
    const allCoins: Coin[] = [];
    const fetchedMap = new Map(fetchedCoins.map(coin => [coin.id, coin]));

    ids.forEach(id => {
        if (cached[id]) {
            allCoins.push(cached[id]);
        } else if (fetchedMap.has(id)) {
            allCoins.push(fetchedMap.get(id)!);
        }
    });

    return allCoins;
};

/**
 * Converts coin symbol to Binance trading pair format (e.g., BTC -> BTCUSDT)
 */
const getBinanceSymbol = (symbol: string): string => {
    // Remove any hyphens or spaces and convert to uppercase
    const cleanSymbol = symbol.replace(/[- ]/g, '').toUpperCase();
    // Most coins trade against USDT on Binance
    // If symbol already ends with USDT, return as is
    if (cleanSymbol.endsWith('USDT')) {
        return cleanSymbol;
    }
    return `${cleanSymbol}USDT`;
};

/**
 * Determines the appropriate interval and limit for Binance API based on days
 * Binance intervals: 1m, 3m, 5m, 15m, 30m, 1h, 2h, 4h, 6h, 8h, 12h, 1d, 3d, 1w, 1M
 */
const getBinanceIntervalAndLimit = (days: number): { interval: string; limit: number } => {
    if (days === 1) {
        // 24h: use 5-minute intervals, max 288 candles (24 * 60 / 5)
        return { interval: '5m', limit: 288 };
    } else if (days <= 7) {
        // 7 days: use 1-hour intervals, max 168 candles (7 * 24)
        return { interval: '1h', limit: Math.min(days * 24, 1000) };
    } else if (days <= 30) {
        // 30 days: use 4-hour intervals, max 180 candles (30 * 24 / 4)
        return { interval: '4h', limit: Math.min(Math.ceil(days * 24 / 4), 1000) };
    } else if (days <= 90) {
        // 90 days: use 1-day intervals, max 90 candles
        return { interval: '1d', limit: Math.min(days, 1000) };
    } else {
        // 365 days: use 1-day intervals, max 365 candles (but API limit is 1000)
        return { interval: '1d', limit: Math.min(days, 1000) };
    }
};

/**
 * Fallback function to fetch market history from CoinGecko API
 * Used when Bybit doesn't support a symbol
 */
const fetchCoinHistoryFromCoinGecko = async (coinId: string, days: number = 7): Promise<ChartDataPoint[]> => {
    const url = `${BASE_URL}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`;
    const data = await fetchWithRetry(url);

    return data.prices.map((item: [number, number]) => ({
        date: item[0],
        price: item[1]
    }));
};

/**
 * Checks if the error indicates an unsupported symbol on Binance
 */
const isUnsupportedSymbolError = (error: any): boolean => {
    if (!error) return false;

    const errorMessage = error.message || error.msg || '';
    const errorCode = error.code;

    // Binance error codes for unsupported/invalid symbols
    // -1121: Invalid symbol
    // -1013: Invalid quantity
    // -1100: Illegal characters found in parameter
    const unsupportedErrorCodes = [-1121, -1013, -1100];

    // Check error codes
    if (errorCode && unsupportedErrorCodes.includes(errorCode)) {
        return true;
    }

    // Check error messages
    const unsupportedMessages = [
        'invalid symbol',
        'symbol not found',
        'symbol does not exist',
        'no symbol found'
    ];

    const lowerMessage = errorMessage.toLowerCase();
    return unsupportedMessages.some(msg => lowerMessage.includes(msg));
};

/**
 * Fetches market history from Binance API with CoinGecko fallback
 * @param coinId - Coin identifier (used for CoinGecko fallback)
 * @param symbol - Coin symbol (e.g., 'BTC', 'ETH')
 * @param days - Number of days of history to fetch
 * @returns Array of chart data points
 */
export const fetchCoinHistory = async (coinId: string, days: number = 7, symbol?: string): Promise<ChartDataPoint[]> => {
    // If symbol is not provided, try to extract from coinId or use a default
    const coinSymbol = symbol || coinId.toUpperCase().replace('-', '');
    const binanceSymbol = getBinanceSymbol(coinSymbol);
    const { interval, limit } = getBinanceIntervalAndLimit(days);

    // Calculate endTime (now) and startTime (days ago)
    const endTime = Date.now();
    const startTime = endTime - (days * 24 * 60 * 60 * 1000);

    const url = `https://api.binance.com/api/v3/klines?symbol=${binanceSymbol}&interval=${interval}&startTime=${startTime}&endTime=${endTime}&limit=${limit}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            // If HTTP error, try CoinGecko fallback
            console.warn(`Binance API HTTP error for ${binanceSymbol}, falling back to CoinGecko`);
            return fetchCoinHistoryFromCoinGecko(coinId, days);
        }

        const data = await response.json();

        // Check for Binance API errors (Binance returns error object with code and msg)
        if (data.code || data.msg) {
            // Check if it's an unsupported symbol error
            if (isUnsupportedSymbolError(data)) {
                console.warn(`Symbol ${binanceSymbol} not supported on Binance, falling back to CoinGecko`);
                return fetchCoinHistoryFromCoinGecko(coinId, days);
            }
            throw new Error(`Binance API Error: ${data.msg || 'Unknown error'}`);
        }

        // Binance returns array of klines
        // Format: [Open time, Open, High, Low, Close, Volume, Close time, Quote asset volume, Number of trades, Taker buy base asset volume, Taker buy quote asset volume, Ignore]
        if (Array.isArray(data)) {
            if (data.length === 0) {
                // Empty result, try CoinGecko fallback
                console.warn(`No market data for ${binanceSymbol} on Binance, falling back to CoinGecko`);
                return fetchCoinHistoryFromCoinGecko(coinId, days);
            }

            // Map candles to chart data points
            // Binance returns data in chronological order (oldest first), so no need to reverse
            return data.map((candle: any[]) => ({
                date: parseInt(candle[0]), // Open time in milliseconds
                price: parseFloat(candle[4]) // Close price
            }));
        }

        throw new Error('Invalid response format from Binance API');
    } catch (error: any) {
        // If it's an unsupported symbol error, fall back to CoinGecko
        if (isUnsupportedSymbolError(error)) {
            console.warn(`Symbol ${binanceSymbol} not supported on Binance, falling back to CoinGecko`);
            try {
                return await fetchCoinHistoryFromCoinGecko(coinId, days);
            } catch (fallbackError) {
                console.error('CoinGecko fallback also failed:', fallbackError);
                throw fallbackError;
            }
        }

        // For other errors, try CoinGecko as a last resort
        console.warn(`Binance API error for ${binanceSymbol}, attempting CoinGecko fallback:`, error);
        try {
            return await fetchCoinHistoryFromCoinGecko(coinId, days);
        } catch (fallbackError) {
            console.error('CoinGecko fallback also failed:', fallbackError);
            throw error; // Throw original error if fallback fails
        }
    }
};

/**
 * Filters and prioritizes news articles by symbol relevance.
 * Articles with symbol in title are prioritized over those with symbol only in body/tags.
 */
const filterNewsBySymbol = (articles: NewsArticle[], symbol: string): NewsArticle[] => {
    const upperSymbol = symbol.toUpperCase();
    const lowerSymbol = symbol.toLowerCase();

    // Common symbol variations and full names
    const symbolVariations = [
        upperSymbol,
        lowerSymbol,
        symbol, // original case
    ];

    // For specific coins, add common name variations
    const symbolMap: Record<string, string[]> = {
        'BTC': ['bitcoin', 'btc'],
        'ETH': ['ethereum', 'eth'],
        'XRP': ['ripple', 'xrp', 'xrp ledger'],
        'ADA': ['cardano', 'ada'],
        'SOL': ['solana', 'sol'],
        'DOGE': ['dogecoin', 'doge'],
        'DOT': ['polkadot', 'dot'],
        'MATIC': ['polygon', 'matic'],
        'LTC': ['litecoin', 'ltc'],
        'BNB': ['binance coin', 'bnb', 'binance'],
    };

    if (symbolMap[upperSymbol]) {
        symbolVariations.push(...symbolMap[upperSymbol]);
    }

    // Filter articles that mention the symbol
    const filtered = articles.filter(article => {
        const title = (article.title || '').toLowerCase();
        const body = (article.body || '').toLowerCase();
        const tags = (article.tags || '').toLowerCase();
        const combinedText = `${title} ${body} ${tags}`;

        // Check if any symbol variation appears in the article
        return symbolVariations.some(variation =>
            combinedText.includes(variation.toLowerCase())
        );
    });

    // Sort by priority: symbol in title first, then by published date (newest first)
    return filtered.sort((a, b) => {
        const aTitle = (a.title || '').toLowerCase();
        const bTitle = (b.title || '').toLowerCase();

        // Check if symbol appears in title
        const aHasSymbolInTitle = symbolVariations.some(variation =>
            aTitle.includes(variation.toLowerCase())
        );
        const bHasSymbolInTitle = symbolVariations.some(variation =>
            bTitle.includes(variation.toLowerCase())
        );

        // Prioritize articles with symbol in title
        if (aHasSymbolInTitle && !bHasSymbolInTitle) return -1;
        if (!aHasSymbolInTitle && bHasSymbolInTitle) return 1;

        // If both have or both don't have symbol in title, sort by published date (newest first)
        return (b.published_on || 0) - (a.published_on || 0);
    });
};

/**
 * Fetches real-time cryptocurrency news from CryptoCompare API.
 * Fetches more news than requested and filters client-side to ensure relevance.
 * @param symbol - The cryptocurrency symbol (e.g., 'BTC', 'ETH', 'XRP')
 * @param limit - Maximum number of news items to fetch (default: 3, max: 50 to avoid quota issues)
 * @returns Array of news articles filtered by symbol
 */
export const fetchCoinNews = async (symbol: string, limit: number = 3): Promise<NewsArticle[]> => {
    // Limit to max 50 to avoid quota issues
    const safeLimit = Math.min(limit, 50);
    // Fetch more articles than needed to account for filtering
    const fetchLimit = Math.min(safeLimit * 5, 200); // Fetch 5x more to ensure we get enough after filtering

    // First, try fetching with General category (more reliable) and filter client-side
    let url = `https://min-api.cryptocompare.com/data/v2/news/?lang=EN&categories=General&limit=${fetchLimit}`;

    try {
        let response = await fetch(url);
        if (!response.ok) {
            console.error("News API responded with an error:", response.status);
            return [];
        }
        let data = await response.json();

        // CryptoCompare returns news in the 'Data' property as an array
        if (data && data.Data && Array.isArray(data.Data)) {
            // Filter articles to only include those relevant to the symbol
            let filteredNews = filterNewsBySymbol(data.Data, symbol);

            // If we don't have enough filtered results, try with symbol-specific category
            if (filteredNews.length < safeLimit && symbol.toUpperCase() !== 'BTC') {
                const symbolUrl = `https://min-api.cryptocompare.com/data/v2/news/?lang=EN&categories=${symbol.toUpperCase()},General&limit=${fetchLimit}`;
                try {
                    const symbolResponse = await fetch(symbolUrl);
                    if (symbolResponse.ok) {
                        const symbolData = await symbolResponse.json();
                        if (symbolData && symbolData.Data && Array.isArray(symbolData.Data)) {
                            // Combine and deduplicate
                            const allArticles = [...data.Data, ...symbolData.Data];
                            const uniqueArticles = allArticles.filter((article, index, self) =>
                                index === self.findIndex(a => a.id === article.id)
                            );
                            filteredNews = filterNewsBySymbol(uniqueArticles, symbol);
                        }
                    }
                } catch (e) {
                    // Ignore errors from symbol-specific fetch, use what we have
                }
            }

            // Return only the requested limit
            return filteredNews.slice(0, safeLimit);
        }

        return [];
    } catch (error) {
        console.error("Failed to fetch news from CryptoCompare:", error);
        return [];
    }
};

export const fetchCoinDescription = async (coinId: string): Promise<string> => {
    // Descriptions rarely change, so we fetch directly
    // Note: Description endpoint returns different structure than market data
    // So we don't cache it in the coin cache (would need separate cache)
    const url = `${BASE_URL}/coins/${coinId}?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false&sparkline=false`;
    try {
        const data = await fetchWithRetry(url);
        return data.description?.en || '';
    } catch (error) {
        console.error("Failed to fetch description:", error);
        return '';
    }
};