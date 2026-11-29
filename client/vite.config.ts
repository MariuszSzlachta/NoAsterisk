import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

import { bundleBudgetPlugin } from './scripts/bundle-budget-plugin.js';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    bundleBudgetPlugin(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'service-worker',
      filename: 'sw.ts',
      injectRegister: false,
      manifest: false,
      injectManifest: {
        globPatterns: [
          'offline.html',
          'favicon.svg',
          'icon-192.png',
          'icon-512.png',
          'icon-maskable-512.png',
          'apple-touch-icon.png',
          'manifest.webmanifest',
        ],
      },
    }),
  ],
  build: {
    // AG Grid is isolated in a deferred route chunk. Gzip and initial-load budgets
    // are enforced independently by bundleBudgetPlugin.
    chunkSizeWarningLimit: 1300,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
