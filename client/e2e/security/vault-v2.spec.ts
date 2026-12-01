import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

import { setupAuthenticatedUser, unlockVault } from '../helpers/auth';
import { recoveryVaultFixture } from '../helpers/recovery-vault-fixture';

const readV2Storage = async (
  page: Parameters<typeof setupAuthenticatedUser>[0],
) =>
  page.evaluate(async () => {
    const databases = await indexedDB.databases();
    const name = databases.find((database) =>
      database.name?.startsWith('budgetflow-vault-v2:user-e2e:workspace-e2e:'),
    )?.name;
    if (name === undefined) return { metadata: undefined, records: [] };
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(name);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const records = await new Promise<ReadonlyArray<Record<string, unknown>>>(
      (resolve, reject) => {
        const request = database
          .transaction('records', 'readonly')
          .objectStore('records')
          .getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      },
    );
    const metadata = await new Promise<Record<string, unknown> | undefined>(
      (resolve, reject) => {
        const request = database
          .transaction('metadata', 'readonly')
          .objectStore('metadata')
          .get('vault');
        request.onsuccess = () =>
          resolve(request.result as Record<string, unknown> | undefined);
        request.onerror = () => reject(request.error);
      },
    );
    database.close();
    return { metadata, records };
  });

const createSavingsBudget = async (
  page: Parameters<typeof setupAuthenticatedUser>[0],
  name: string,
  goal: string,
): Promise<void> => {
  await page
    .getByRole('button', { name: 'Utwórz budżet', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Oszczędnościowy', exact: true })
    .click();
  await page.getByLabel('Nazwa budżetu').fill(name);
  await page.getByLabel(/Cel oszczędności/).fill(goal);
  await page.getByRole('button', { name: 'Utwórz', exact: true }).click();
};

test.describe('Vault Protocol v2', () => {
  test('ordinary account login on a new browser cannot create or replace a vault', async ({
    page,
  }) => {
    await setupAuthenticatedUser(page, 'Superuser', { unlock: false });
    await page.goto('/budgets');

    await expect(
      page.getByRole('button', { name: 'Odblokuj to urządzenie' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Utwórz budżet', exact: true }),
    ).not.toBeVisible();
  });

  test('first trusted browser creates recovery before enrollment', async ({
    page,
  }) => {
    await setupAuthenticatedUser(page, 'Superuser', {
      unlock: false,
      vaultStatus: 'empty',
    });
    await page.goto('/budgets');
    await page.getByRole('button', { name: 'Odblokuj to urządzenie' }).click();
    await page.getByRole('button', { name: 'Wygeneruj kod recovery' }).click();
    await expect(page.locator('code')).toHaveText(/^BF2:[0-9a-f]{136}$/i);
    await expect(
      page.getByRole('img', { name: 'Kod QR kodu recovery' }),
    ).toBeVisible();
  });

  test('new browser can start trusted-device QR enrollment and opens the scanner', async ({
    page,
  }) => {
    await setupAuthenticatedUser(page, 'Superuser', { unlock: false });
    await page.goto('/budgets');
    await page.getByRole('button', { name: 'Odblokuj to urządzenie' }).click();
    await page
      .getByRole('button', { name: 'Użyj zaufanego urządzenia' })
      .click();
    await expect(
      page.getByRole('img', {
        name: 'Zatwierdź tę przeglądarkę na zaufanym urządzeniu',
      }),
    ).toBeVisible({ timeout: 30_000 });
    await page
      .getByRole('button', { name: 'Skanuj QR zaufanego urządzenia' })
      .click();
    await expect(page.getByLabel('Trusted-device QR scanner')).toBeVisible();
    await page
      .getByRole('button', { name: 'Anuluj enrollment zaufanego urządzenia' })
      .click();
    await expect(page.getByLabel('Kod recovery')).toBeVisible();
  });

  test('recovery unlocks without a vault-password prompt and stores opaque records', async ({
    page,
  }) => {
    await setupAuthenticatedUser(page, 'Superuser', { unlock: false });
    await page.goto('/budgets');
    await unlockVault(page);
    await createSavingsBudget(page, 'Private v2 budget', '15000');

    await expect
      .poll(async () => (await readV2Storage(page)).records.length)
      .toBeGreaterThan(0);
    const storage = await readV2Storage(page);
    const serialized = JSON.stringify(storage);
    expect(serialized).not.toContain('Private v2 budget');
    expect(serialized).not.toMatch(/serverShare|vmk|prfOutput/i);
    await expect(page.getByLabel('Hasło sejfu')).not.toBeVisible();
    await expect(page.getByLabel('Kod recovery')).not.toBeVisible();
  });

  test('sync request contains opaque ciphertext and no business plaintext', async ({
    page,
  }) => {
    await setupAuthenticatedUser(page, 'Superuser', { unlock: false });
    await page.goto('/budgets');
    await unlockVault(page);
    await createSavingsBudget(page, 'Opaque sync secret', '1000');
    await page.getByRole('button', { name: 'Konto domowe' }).click();
    await page.getByRole('menuitem', { name: 'Ustawienia' }).click();

    const requestPromise = page.waitForRequest(
      (request) =>
        request.url().includes('/api/users/me/vault/sync/') &&
        request.method() === 'PUT',
    );
    await page.getByRole('button', { name: 'Wyślij lokalne dane' }).click();
    const body = JSON.parse(
      (await requestPromise).postData() ?? '{}',
    ) as Record<string, unknown>;
    expect(typeof body.ciphertext).toBe('string');
    expect(typeof body.signature).toBe('string');
    expect(JSON.stringify(body)).not.toContain('Opaque sync secret');
  });

  test('local changes trigger automatic opaque sync after unlock', async ({
    page,
  }) => {
    await setupAuthenticatedUser(page, 'Superuser', { unlock: false });
    await page.goto('/budgets');
    await unlockVault(page);

    const requestPromise = page.waitForRequest(
      (request) =>
        request.url().includes('/api/users/me/vault/sync/') &&
        request.method() === 'PUT',
    );
    await createSavingsBudget(page, 'Automatic sync secret', '2000');
    const request = await requestPromise;
    const body = JSON.parse(request.postData() ?? '{}') as Record<
      string,
      unknown
    >;
    expect(typeof body.ciphertext).toBe('string');
    expect(typeof body.signature).toBe('string');
    expect(JSON.stringify(body)).not.toContain('Automatic sync secret');
  });

  test('recovers a revision gap between two trusted browser profiles after preserving local edits', async ({
    page,
    browser,
    baseURL,
  }) => {
    const secondContext = await browser.newContext({ baseURL });
    const witness = await secondContext.newPage();
    try {
      await setupAuthenticatedUser(page, 'Superuser', { unlock: false });
      await setupAuthenticatedUser(witness, 'Superuser', { unlock: false });
      let latest = await recoveryVaultFixture.buildSnapshot(page);
      let revision = 1;
      let offline = false;
      let destinationWrites = 0;

      for (const profile of [page, witness]) {
        await profile.route(
          '**/api/users/me/vault/sync/vault-e2e',
          async (route) => {
            if (profile === page && offline)
              return route.abort('internetdisconnected');
            if (route.request().method() === 'GET')
              return route.fulfill({
                json: { status: 'available', snapshot: latest },
              });
            if (profile === page) destinationWrites += 1;
            const candidate: unknown = route.request().postDataJSON();
            if (
              typeof candidate !== 'object' ||
              candidate === null ||
              !('revision' in candidate) ||
              candidate.revision !== revision + 1 ||
              !('envelopeHash' in candidate) ||
              typeof candidate.envelopeHash !== 'string' ||
              !('previousEnvelopeHash' in candidate) ||
              candidate.previousEnvelopeHash !== latest.envelopeHash ||
              route.request().headers()['if-match'] !== String(revision)
            )
              return route.fulfill({ status: 409, json: {} });
            revision = candidate.revision;
            latest = { ...candidate };
            return route.fulfill({
              json: {
                status: 'saved',
                revision,
                envelopeHash: candidate.envelopeHash,
              },
            });
          },
        );
        await profile.goto('/budgets');
        await unlockVault(profile);
      }

      const enrolled = await Promise.all(
        [page, witness].map((profile) =>
          profile.evaluate(async () => {
            const { vaultDeviceId } =
              await import('/src/shared/api/vault-protocol/device-id.ts');
            return vaultDeviceId.get();
          }),
        ),
      );
      expect(new Set(enrolled).size).toBe(2);
      await witness.route('**/api/users/me/vault/devices', (route) =>
        route.fulfill({
          json: enrolled.map((deviceId) => ({
            deviceId,
            vaultId: 'vault-e2e',
            keyId: 'key-e2e',
            status: 'active',
            createdAt: '2026-01-01T00:00:00.000Z',
            lastSeenAt: '2026-01-01T00:00:00.000Z',
          })),
        }),
      );

      offline = true;
      await createSavingsBudget(page, 'Offline local budget', '1200');
      await createSavingsBudget(witness, 'Cloud revision two', '2000');
      await expect(witness.getByText('Cloud revision two')).toBeVisible();
      await witness.getByRole('button', { name: 'Konto domowe' }).click();
      await witness.getByRole('menuitem', { name: 'Ustawienia' }).click();
      await witness
        .getByRole('button', { name: 'Wyślij lokalne dane' })
        .click();
      await expect.poll(() => revision).toBe(2);
      await witness.getByRole('link', { name: 'Budżety', exact: true }).click();
      await createSavingsBudget(witness, 'Cloud revision three', '3000');
      await expect.poll(() => revision).toBe(3);
      offline = false;

      for (const profile of [page, witness]) {
        await profile.getByRole('button', { name: 'Konto domowe' }).click();
        await profile.getByRole('menuitem', { name: 'Ustawienia' }).click();
      }
      await expect(
        page.getByText(
          'Zweryfikuj punkt kontrolny, aby wznowić synchronizację',
        ),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Wyślij lokalne dane' }),
      ).toBeDisabled();
      await page
        .getByRole('button', { name: 'Odzyskaj synchronizację przez QR' })
        .click();
      await expect(
        page.getByRole('img', { name: 'Kod QR żądania odzyskiwania' }),
      ).toBeVisible();
      await page.getByText('Pokaż kod tekstowy', { exact: true }).click();
      const request = await page
        .getByLabel('Pokaż kod tekstowy', { exact: true })
        .inputValue();
      await witness
        .getByRole('button', { name: 'Udostępnij punkt kontrolny' })
        .click();
      await witness.getByLabel('Wklej kod z drugiego urządzenia').fill(request);
      await witness.getByRole('button', { name: 'Użyj kodu' }).click();
      await expect(
        witness.getByRole('img', { name: 'Kod QR odpowiedzi odzyskiwania' }),
      ).toBeVisible();
      await witness.getByText('Pokaż kod tekstowy', { exact: true }).click();
      const response = await witness
        .getByLabel('Pokaż kod tekstowy', { exact: true })
        .inputValue();
      await page
        .getByLabel('Wklej kod z drugiego urządzenia')
        .fill(response.replace('"keyId":"key-e2e"', '"keyId":"other-key"'));
      await page.getByRole('button', { name: 'Użyj kodu' }).click();
      await expect(
        page.getByText(/Nie udało się zweryfikować punktu kontrolnego/),
      ).toBeVisible();
      await page.getByLabel('Wklej kod z drugiego urządzenia').fill(response);
      await page.getByRole('button', { name: 'Użyj kodu' }).click();

      const restore = page.getByRole('button', {
        name: 'Zastąp lokalne dane i wznów synchronizację',
      });
      await expect(restore).toBeDisabled();
      const downloadStarted = page.waitForEvent('download');
      await page
        .getByRole('button', { name: 'Wyeksportuj niezsynchronizowane zmiany' })
        .click();
      const download = await downloadStarted;
      expect(download.suggestedFilename()).toMatch(/^budget-export-.*\.json$/u);
      expect(await readFile(await download.path(), 'utf8')).toContain(
        'Offline local budget',
      );
      await restore.click();
      await expect(page.getByText('Dane są aktualne')).toBeVisible();
      expect(destinationWrites).toBe(0);

      await page.getByRole('link', { name: 'Budżety', exact: true }).click();
      await expect(page.getByText('Cloud revision three')).toBeVisible();
      await expect(page.getByText('Offline local budget')).toHaveCount(0);
      await createSavingsBudget(page, 'Budget after recovery', '4000');
      await expect.poll(() => revision).toBe(4);
      expect(destinationWrites).toBe(1);
    } finally {
      await secondContext.close();
    }
  });

  test('recovery fails closed when the remote snapshot is unavailable', async ({
    page,
  }) => {
    await setupAuthenticatedUser(page, 'Superuser', { unlock: false });
    await page.route('**/api/users/me/vault/sync/vault-e2e', (route) =>
      route.request().method() === 'GET'
        ? route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ status: 'empty' }),
          })
        : route.fallback(),
    );
    await page.goto('/budgets');
    await page.getByRole('button', { name: 'Odblokuj to urządzenie' }).click();

    const recoveryInput = page.getByLabel('Kod recovery');
    await recoveryInput.fill(recoveryVaultFixture.recoveryCode);
    await page
      .getByRole('button', { name: 'Odtwórz i zarejestruj urządzenie' })
      .click();

    await expect(
      page.getByText(
        'Odtwarzanie nie powiodło się. Sprawdź kod recovery i spróbuj ponownie.',
      ),
    ).toBeVisible();
    await expect(recoveryInput).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Utwórz budżet', exact: true }),
    ).not.toBeVisible();
  });

  test('expired interactive sign-in during recovery confirmation prompts sign-in and allows retry', async ({
    page,
  }) => {
    await setupAuthenticatedUser(page, 'Superuser', { unlock: false });
    await page.route('**/api/users/me/vault/enrollment/v2/confirm', (route) =>
      route.fulfill({
        status: 403,
        json: { code: 'STEP_UP_REQUIRED', message: 'step-up-required' },
      }),
    );
    await page.goto('/budgets');
    await page.getByRole('button', { name: 'Odblokuj to urządzenie' }).click();
    await page
      .getByLabel('Kod recovery')
      .fill(recoveryVaultFixture.recoveryCode);
    await page
      .getByRole('button', { name: 'Odtwórz i zarejestruj urządzenie' })
      .click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('status')).toContainText(
      'Dla bezpieczeństwa zaloguj się ponownie, aby odblokować sejf.',
    );
    await expect(page.getByLabel('Kod recovery')).toHaveCount(0);

    await page.unroute('**/api/users/me/vault/enrollment/v2/confirm');
    await page.getByLabel('Email').fill('admin@budget.local');
    await page.getByLabel('Hasło').fill('e2e-test-password');
    await page.getByRole('button', { name: 'Zaloguj', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.goto('/budgets');
    await unlockVault(page);
    await expect(
      page.getByRole('button', { name: 'Utwórz budżet', exact: true }).first(),
    ).toBeVisible();
  });
});
