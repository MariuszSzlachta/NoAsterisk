import { expect, test } from '@playwright/test';

const allowedAssets = [
  '/offline.html',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/manifest.webmanifest',
];

test('activation does not delete another application cache', async ({
  page,
}) => {
  await page.goto('/offline.html');
  const unrelated = await page.evaluate(async () => {
    const name = `another-app-precache-v1-${location.origin}/`;
    await caches.open(name);
    return name;
  });
  await page.goto('/login');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  expect(
    await page.evaluate(
      async (name) => (await caches.keys()).includes(name),
      unrelated,
    ),
  ).toBe(true);
});

test('serves a retryable offline document and keeps API responses out of cache', async ({
  page,
  context,
}) => {
  await page.goto('/transactions');
  await expect(page).toHaveURL(/\/login/);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect
    .poll(() =>
      page.evaluate(() => navigator.serviceWorker.controller !== null),
    )
    .toBe(true);

  const status = await page.evaluate(
    async () => (await fetch('/api/vault/bootstrap')).status,
  );
  expect(status).toBe(401);
  const entries = await page.evaluate(async () => {
    const names = await caches.keys();
    return (
      await Promise.all(
        names.map(async (name) =>
          (await (await caches.open(name)).keys()).map(
            (request) => new URL(request.url).pathname,
          ),
        ),
      )
    ).flat();
  });
  expect(entries).toContain('/offline.html');
  expect(entries.every((path) => allowedAssets.includes(path))).toBe(true);

  await context.setOffline(true);
  await page.goto('/transactions');
  await expect(
    page.getByRole('heading', { name: 'You are offline' }),
  ).toBeVisible();
  await context.setOffline(false);
  await page.getByRole('link', { name: 'Try again' }).click();
  await expect(page).toHaveURL(/\/login/);
});

test.beforeEach(async ({ request }) => {
  await request.post('/__fixture/reset');
});

test('authenticates, syncs and preserves local data across an update and rollback', async ({
  page,
  request,
  context,
}) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('member@budget.local');
  await page.getByLabel('Hasło').fill('synthetic-password');
  await page.getByRole('button', { name: 'Zaloguj', exact: true }).click();
  await page.waitForURL('**/dashboard');
  await page.getByRole('button', { name: 'Wygeneruj kod recovery' }).click();
  await page.getByRole('button', { name: 'Mam bezpieczną kopię kodu' }).click();
  await expect(page.getByRole('heading', { name: 'Pulpit' })).toBeVisible();
  await page.getByRole('link', { name: 'Transakcje', exact: true }).click();
  await page.getByRole('button', { name: 'Dodaj transakcję' }).click();
  await page.getByLabel('Tytuł').fill('Synthetic purchase');
  await page.getByLabel('Kwota').fill('12.34');
  await page.getByRole('button', { name: 'Dodaj', exact: true }).click();
  await expect(page.getByText('Synthetic purchase').first()).toBeVisible();
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Wyślij lokalne dane' }).click();
  await expect(page.getByText('Dane są aktualne')).toBeVisible();
  await expect
    .poll(async () =>
      (await (await request.get('/__fixture/requests')).json()).some(
        (entry: { path: string; method: string }) =>
          entry.path.includes('/vault/sync/') && entry.method === 'PUT',
      ),
    )
    .toBe(true);
  const entries = await page.evaluate(async () =>
    (
      await Promise.all(
        (await caches.keys()).map(async (name) =>
          (await (await caches.open(name)).keys()).map(
            (item) => new URL(item.url).pathname,
          ),
        ),
      )
    ).flat(),
  );
  expect(entries.length).toBeGreaterThan(0);
  expect(entries.every((path) => allowedAssets.includes(path))).toBe(true);
  const calls = await (await request.get('/__fixture/requests')).json();
  expect(
    calls.some((entry: { path: string }) => entry.path === '/api/auth/login'),
  ).toBe(true);
  expect(
    calls.some((entry: { path: string }) =>
      entry.path.endsWith('/vault/enrollment/v2/confirm'),
    ),
  ).toBe(true);

  await page.goto('/transactions');
  await expect(page.getByText('Synthetic purchase').first()).toBeVisible();
  await page.getByRole('button', { name: 'Dodaj transakcję' }).click();
  await page.getByLabel('Tytuł').fill('Unfinished edit');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await request.post('/__fixture/build', { data: { build: 'B' } });
  await page.evaluate(async () => {
    await (await navigator.serviceWorker.ready).update();
  });
  await expect
    .poll(() =>
      page.evaluate(
        async () => (await navigator.serviceWorker.ready).waiting !== null,
      ),
    )
    .toBe(true);
  await expect(page.getByLabel('Tytuł')).toHaveValue('Unfinished edit');
  await page.close();

  let reopened = await context.newPage();
  await reopened.goto('/transactions');
  await expect(reopened.getByText('Synthetic purchase').first()).toBeVisible();
  const cachedOffline = () =>
    reopened.evaluate(async () => {
      const keys = await caches.keys();
      for (const name of keys) {
        if (!name.startsWith('noasterisk-')) continue;
        const response = await (
          await caches.open(name)
        ).match('/offline.html', { ignoreSearch: true });
        if (response) return response.text();
      }
      return '';
    });
  await expect.poll(cachedOffline).toContain('build B');
  await request.post('/__fixture/build', { data: { build: 'A' } });
  await reopened.evaluate(async () => {
    await (await navigator.serviceWorker.ready).update();
  });
  await expect
    .poll(() =>
      reopened.evaluate(
        async () => (await navigator.serviceWorker.ready).waiting !== null,
      ),
    )
    .toBe(true);
  await reopened.close();
  reopened = await context.newPage();
  await reopened.goto('/transactions');
  await expect(reopened.getByText('Synthetic purchase').first()).toBeVisible();
  await expect.poll(cachedOffline).toContain('You are offline');
  await expect.poll(cachedOffline).not.toContain('build B');
});
