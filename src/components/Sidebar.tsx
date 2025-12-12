import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth, SignInButton } from '@clerk/clerk-react';
import { motion } from 'framer-motion';
import { clerkAppearance } from '../config/clerkAppearance';
import { LayoutDashboard, Star, PieChart, Menu, X, Sparkles, Zap } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { isSignedIn } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [
    { path: '/', label: 'Market Overview', icon: LayoutDashboard },
    { path: '/watchlist', label: 'Watchlist', icon: Star },
    { path: '/portfolio', label: 'Portfolio', icon: PieChart },
  ];

  return (
    <>
      {/* Mobile Trigger */}
      <button
        className="lg:hidden fixed bottom-4 right-4 z-50 bg-indigo-600 text-white p-3 rounded-full shadow-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:block
        ${mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        <nav className="p-4 pt-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path === '/' && location.pathname.startsWith('/coin'));

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`
                  w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors
                  ${isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }
                  cursor-pointer
                `}
              >
                <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-200 dark:border-gray-800">
          {!isSignedIn ? (
            <SignInButton mode="modal" appearance={clerkAppearance}>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-violet-50 dark:bg-violet-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-semibold shadow-sm hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 border border-violet-100 dark:border-violet-900/50"
              >
                <Zap size={14} className="text-indigo-600 dark:text-indigo-400" />
                <span className="tracking-tight">Sign In</span>
              </motion.button>
            </SignInButton>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 border border-indigo-100 dark:border-indigo-800/30"
            >
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
                  <Sparkles size={14} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-indigo-900 dark:text-indigo-200 tracking-tight">Pro Tip</h4>
                  <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-1 leading-relaxed">
                    Click on any coin row to view detailed charts and historical data.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
};