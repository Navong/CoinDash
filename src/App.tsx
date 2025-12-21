import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useClerkDataSync } from './hooks/useClerkDataSync';
import { useBinanceWebSocket } from './hooks/useBinanceWebSocket';
import { useSessionTimeout } from './hooks/useSessionTimeout';
import { useStore } from './store/useStore';
import { Header } from './components/Header';
import { AppRoutes } from './routes';

function App() {
  const { theme } = useStore();

  // Sync data with Clerk user metadata
  useClerkDataSync();

  useBinanceWebSocket();

  // Automatically end the auth session after a period of inactivity.
  // Currently set to 15 minutes for production.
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
            <AppRoutes />
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default App;
