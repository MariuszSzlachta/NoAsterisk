import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { getRootElement } from '#app/get-root-element';
import { AppProviders } from '#app/providers/AppProviders';
import { AppRouter } from '#app/routing/AppRouter';
import { i18nReady } from '#shared/i18n';

import './index.css';

await i18nReady;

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

createRoot(getRootElement()).render(
  <StrictMode>
    <AppProviders>
      <AppRouter />
    </AppProviders>
  </StrictMode>,
);
