import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useBinanceWebSocket } from '../useBinanceWebSocket';
import { useStore } from '../../store/useStore';

// Mock WebSocket globally
class MockWebSocket {
  onopen: ((ev: Event) => any) | null = null;
  onmessage: ((ev: MessageEvent) => any) | null = null;
  onerror: ((ev: Event) => any) | null = null;
  onclose: ((ev: CloseEvent) => any) | null = null;

  static instances: MockWebSocket[] = [];
  url: string;

  constructor(url: string) {
    this.url = url;
    MockWebSocket.instances.push(this);
  }

  close() { }
}


describe('useBinanceWebSocket', () => {
  beforeEach(() => {
    vi.stubGlobal('WebSocket', MockWebSocket as any);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('updates live prices when receiving Binance mini ticker data', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => { });

    renderHook(() => useBinanceWebSocket());

    // Grab the created WebSocket instance
    const wsInstance = MockWebSocket.instances[0];

    // Simulate a message from Binance mini ticker stream
    const message = {
      data: JSON.stringify([
        {
          s: 'BTCUSDT',
          c: '50000',
          o: '40000',
          v: '100',
          h: '55000',
          l: '39000',
        },
      ]),
    } as MessageEvent;

    if (wsInstance && wsInstance.onmessage) {
      wsInstance.onmessage(message as any);
    }

    const state = useStore.getState();
    expect(state.livePrices['btc']).toBeDefined();

    spy.mockRestore();
  });
});
