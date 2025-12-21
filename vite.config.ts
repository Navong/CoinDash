import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // React core
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // State management
          'state-vendor': ['zustand', '@tanstack/react-query'],
          // UI libraries
          'ui-vendor': ['framer-motion', 'lucide-react'],
          // Charts
          'charts-vendor': ['recharts'],
          // Auth
          'auth-vendor': ['@clerk/clerk-react'],
          // AI/API
          'api-vendor': ['@google/genai', 'groq-sdk'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
