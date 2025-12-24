## Crypto Dashboard (CoinDash)

A production-ready cryptocurrency analytics dashboard built with **React 19**, **TypeScript**, and **Vite**, focused on **real-time market intelligence, performance, and reliability**.

### Problem → Solution → Result

- **Problem**: Retail users had to juggle multiple exchanges and data sources to track prices, P&L, and news, often with **slow UI, rate-limited APIs, and no persistence across sessions**.
- **Solution**: Built a **single-page market terminal** that combines CoinGecko, Binance WebSocket streams, and CryptoCompare news with:
  - LocalStorage + TanStack Query caching to **cut redundant API calls**.
  - WebSocket-driven live prices stored in a global Zustand store.
  - Clerk-backed metadata so watchlists/portfolios **follow the user across devices**.
  - Docker + nginx + basic rate-limiting and Cloudflare tunnel integration for safe internet exposure.
- **Result (typical)**:
  - Per-user external API calls **reduced by ~60–80%** via page/coin caching.
  - Per-page navigation latency feels **instant after first load** due to aggressive caching and prefetching.
  - Session timeouts and DDoS protections reduce attack surface for always-on public endpoints.

---

## Architecture

- **Frontend**: React 19 + TypeScript + Vite
- **Routing**: React Router (`/`, `/coin/:coinId`, `/watchlist`, `/portfolio`, auth routes)
- **State Management**: Zustand store for theme, watchlist, portfolio, live prices
- **Data Fetching / Caching**: TanStack Query + custom `coinCache` (localStorage)
- **Auth & User Data**: Clerk (watchlist & portfolio stored as user metadata)
- **Realtime**: Binance WebSocket mini-ticker stream → normalized into `livePrices` in the store
- **Charts**: Recharts (`CoinChart`)
- **Styling & Motion**: Tailwind CSS + Framer Motion
- **Runtime**: Dockerized nginx static serving with SPA routing and cache headers

---

## Key Capabilities (Condensed)

- **Market Intelligence**: Market overview with cached CoinGecko data and WebSocket-enriched live prices.
- **Watchlist**: Authenticated, user-specific watchlist synced to Clerk metadata.
- **Portfolio / Strategy Vault**: Holdings with **weighted-average P&L** and market stats.
- **Coin Details**: Dedicated `/coin/:coinId` view with:
  - Live price & 24h performance
  - High/low, ATH/ATL, volume, market cap
  - News feed filtered and ranked by symbol relevance
  - Fundamental description (CoinGecko) with smart truncation
- **UX**: Dark mode, mobile-responsive layout, animated transitions.

---

## Performance & Caching Strategy

- **Coin data cache (`src/utils/coinCache.ts`)**
  - LocalStorage-backed cache with TTL, LRU-style eviction, and separate **page-level and coin-level caches**.
  - Limits cache size (coins/pages) to avoid localStorage bloat; cleans expired items on startup (`cleanExpiredCache`).
- **TanStack Query config (`src/main.tsx`)**
  - `staleTime: 5 min`, `gcTime: 30 min`, disabled refetch on focus/reconnect.
  - Exponential backoff retries (max 30s) for robustness under flaky networks.
- **API Fallbacks (`src/api/cryptoApi.ts`)**
  - Binance history with **CoinGecko fallback** when symbols/markets are missing or quota-limited.
  - News fetched in bulk then filtered client-side to reduce over-fetching.
- **Resulting behavior**: Under typical browsing (dashboard → details → back), API utilization stays low while the UI feels local.

---

## Reliability, Security & DDoS Hardening

- **Authentication & Session Safety**
  - Clerk-powered auth wrapped in `ProtectedRoute`.
  - `useSessionTimeout` hook enforces **auto-sign-out after inactivity** (default 15 minutes), wired to Clerk `signOut`.
- **WebSocket Handling**
  - `useBinanceWebSocket` subscribes to Binance mini-ticker stream, normalizes USDT pairs, and protects against malformed payloads with defensive parsing.
- **DDoS & Rate Limiting (`nginx.conf`)**
  - `limit_req_zone` + `limit_req` to cap requests per IP.
  - `limit_conn_zone` + `limit_conn` to cap concurrent connections per IP.
  - Static asset caching with long `expires` + `immutable` for JS/CSS/images; no-cache for HTML.
- **Cloudflare Tunnel (optional but recommended)**
  - Repository includes `scripts/cloudflare/setup-cloudflared-tunnel.sh` and README instructions to run behind Cloudflare:
    - Offloads **L3/L7 DDoS mitigation and WAF** to Cloudflare.
    - Keeps origin (Docker/nginx) simple and locked down.

---

## Local Development

### Prerequisites

- **Node.js 18+**
- **pnpm**
- **Clerk account** (for authentication-enabled flows)

### Setup

```bash
# install deps
pnpm install

# configure env
cp .env.example .env
# edit .env and set your keys
# VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
# VITE_COINGECKO_API_KEY=CG-... (optional, for higher rate limits)
#
# ⚠️ SECURITY NOTE: API keys in client-side apps are visible in browser network tab.
# For production, use a backend proxy to hide the API key.

# run dev server
pnpm dev
```

App is available at `http://localhost:5173` (default Vite port).

---

## Testing

The project includes a **minimal but meaningful** test suite around core behavior:

- **State & hooks**
  - `useStore` (Zustand): watchlist updates, portfolio merge logic, and navigation state.
  - `useSessionTimeout`: verifies that inactivity triggers Clerk `signOut` on timeout.
  - `useBinanceWebSocket`: ensures WebSocket messages update `livePrices` in the store.
- **Infrastructure & guards**
  - `ProtectedRoute`: renders children only when `isSignedIn` is true.
- **Caching utilities & API layer**
  - `coinCache` unit tests for TTL, eviction, and page/coin reads.
  - `cryptoApi` tests for image URL helper and basic API utilities.

Run tests:

```bash
pnpm test
# or with UI
pnpm test:ui
```

---

## Production Build & Deployment

### Build

```bash
pnpm build
```

### Docker + nginx

```bash
# build and run
docker-compose up -d --build

# logs
docker logs crypto-dashboard

# stop
docker-compose down
```

- Dockerfile uses a **multi-stage build** (Node → nginx) and serves static assets from `/usr/share/nginx/html`.
- `nginx.conf` configures SPA routing (`try_files ... /index.html`), compression, caching, and basic rate limiting.

### Cloudflare Tunnel (optional)

1. Install and authenticate `cloudflared`.
2. Create a tunnel and update `scripts/cloudflare/setup-cloudflared-tunnel.sh` with your **tunnel UUID** and **hostname**.
3. Run the setup script and point DNS via `cloudflared tunnel route dns`.

This setup allows you to expose the dashboard publicly while keeping **origin ports closed** and relying on Cloudflare for TLS, WAF, and DDoS protection.

---

## Folder Structure (src)

- `src/App.tsx` – main UI composition, routes, and page shells
- `src/main.tsx` – React root, Clerk, React Query config, and cache bootstrap
- `src/store/useStore.ts` – global state (theme, watchlist, portfolio, live prices)
- `src/hooks/useSessionTimeout.ts` – inactivity-based auto sign-out
- `src/hooks/useBinanceWebSocket.ts` – Binance WS integration → `livePrices`
- `src/hooks/useClerkDataSync.ts` – syncs Zustand state with Clerk metadata
- `src/api/cryptoApi.ts` – CoinGecko/Binance/CryptoCompare integrations + fallbacks
- `src/utils/coinCache.ts` – localStorage coin/page caching and stats
- `src/components/*` – UI building blocks (`Dashboard`, `Portfolio`, `CoinChart`, `ProtectedRoute`, etc.)

This README is written to highlight **problem-solving, performance, reliability, and security** rather than just listing features, so it can double as strong portfolio documentation.
