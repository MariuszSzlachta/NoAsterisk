import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppProviders } from '#app/providers/AppProviders';
import { AppRouter } from '#app/routing/AppRouter';

import '#shared/i18n/i18n';
import './index.css';

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener(
    'load',
    () => {
      void navigator.serviceWorker.register('/sw.js').catch(() => {
        // The online application remains usable if registration fails.
      });
    },
    { once: true },
  );
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <AppProviders>
      <AppRouter />
    </AppProviders>
  </StrictMode>,
);
