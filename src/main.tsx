import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ClerkProvider } from '@clerk/clerk-react';
import { cleanExpiredCache } from './utils/coinCache';
import './index.css';
import App from './App.tsx';

// Get the Clerk publishable key from environment variables
const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkPubKey) {
  console.warn('VITE_CLERK_PUBLISHABLE_KEY is not set. Authentication will not work.');
}

/**
 * Configured QueryClient with optimized caching defaults
 * - Reduces API calls by caching responses
 * - Improves UX with instant data on navigation
 * - Balances freshness with performance
 * - Works with localStorage cache for even better performance
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 5 minutes (prevents unnecessary refetches)
      // Longer staleTime since we have localStorage cache as backup
      staleTime: 1000 * 60 * 5,
      // Cache data for 30 minutes (keeps data in memory for instant navigation)
      gcTime: 1000 * 60 * 30,
      // Don't refetch on window focus (reduces API calls)
      refetchOnWindowFocus: false,
      // Don't refetch on reconnect (reduces API calls)
      refetchOnReconnect: false,
      // Retry failed requests up to 2 times
      retry: 2,
      // Retry delay increases exponentially
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});

// Clean expired cache entries on app start
cleanExpiredCache();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ClerkProvider publishableKey={clerkPubKey || ''}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </ClerkProvider>
  </StrictMode>,
);
