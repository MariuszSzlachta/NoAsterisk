import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  // The first Vite transforms can be slow on a clean install; keep the suite
  // deterministic without retrying tests or hiding actual assertion failures.
  timeout: 60_000,
  // The local Vite server and the browser crypto fixtures are intentionally
  // serialized by default. CI already used one worker; keeping the same
  // default locally makes the full suite reproducible. Operators may opt in
  // to bounded parallelism with E2E_WORKERS when the environment supports it.
  workers: process.env.E2E_WORKERS ? Number(process.env.E2E_WORKERS) : 1,
  reporter: process.env.CI ? 'github' : 'html',

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: {
    command: 'npm run dev',
    port: 5173,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
