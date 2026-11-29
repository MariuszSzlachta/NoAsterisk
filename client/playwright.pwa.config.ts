import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e-pwa',
  workers: 1,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:4179',
    serviceWorkers: 'allow',
  },
  webServer: {
    command: 'node e2e-pwa/server.mjs',
    port: 4179,
    reuseExistingServer: false,
  },
});
