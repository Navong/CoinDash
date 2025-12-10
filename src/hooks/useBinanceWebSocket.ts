import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';

/**
 * Binance WebSocket ticker data structure
 * Note: Market cap is NOT available from Binance WebSocket
 * We can only get: price, 24h change %, volume, high/low
 */
interface BinanceTickerData {
  price: number;
  changePercent: number;
  volume24h?: number;
  high24h?: number;
  low24h?: number;
}

export const useBinanceWebSocket = () => {
  const updateLivePrices = useStore((state) => state.updateLivePrices);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Use All Market Mini Tickers Stream (recommended, as !ticker@arr is deprecated)
    // Docs: https://developers.binance.com/docs/binance-spot-api-docs/web-socket-streams
    // Note: For full ticker data with volume, we can use individual symbol streams
    // but for now we'll use the mini ticker stream which is more efficient
    const ws = new WebSocket('wss://stream.binance.com:9443/ws/!miniTicker@arr');
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to Binance WebSocket (Mini Ticker Stream)');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (Array.isArray(data)) {
          const updates: Record<string, BinanceTickerData> = {};

          data.forEach((ticker: any) => {
            // Filter for USDT pairs only to match our USD dashboard
            if (ticker.s && ticker.s.endsWith('USDT')) {
              // Convert symbol to lowercase and remove USDT to match CoinGecko symbols roughly
              // Note: This is a simple mapping. Some tokens might differ (e.g. MIOTA vs IOTA).
              const symbol = ticker.s.slice(0, -4).toLowerCase();

              // Mini ticker provides: symbol, close price, open price, high, low, volume, quote volume, event time
              const closePrice = parseFloat(ticker.c || ticker.closePrice || '0');
              const openPrice = parseFloat(ticker.o || ticker.openPrice || '0');

              // Calculate 24h change percentage
              const changePercent = openPrice > 0
                ? ((closePrice - openPrice) / openPrice) * 100
                : 0;

              updates[symbol] = {
                price: closePrice,
                changePercent: changePercent,
                volume24h: ticker.v ? parseFloat(ticker.v) : undefined,
                high24h: ticker.h ? parseFloat(ticker.h) : undefined,
                low24h: ticker.l ? parseFloat(ticker.l) : undefined,
              };
            }
          });

          if (Object.keys(updates).length > 0) {
            updateLivePrices(updates);
          }
        }
      } catch (error) {
        console.error('Error parsing Binance WS data:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('Binance WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('Binance WebSocket disconnected');
      // Optionally implement reconnection logic here
    };

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [updateLivePrices]);
};