import { expect, test } from '@playwright/test';

import { setupAdminApiMocks, setupAuthenticatedUser, unlockVault } from '../helpers/auth';

test('generates demo transactions for the selected month and keeps them in the vault', async ({ page }) => {
  await setupAuthenticatedUser(page, 'Superuser');
  await setupAdminApiMocks(page);
  await page.goto('/settings');
  await unlockVault(page);
  await page.getByRole('link', { name: 'Generator transakcji testowych' }).click();
  await expect(page.getByRole('tab', { name: 'Dane testowe' })).toHaveAttribute('aria-selected', 'true');

  await page.getByRole('combobox', { name: 'Miesiąc' }).click();
  await page.getByRole('option', { name: 'luty' }).click();
  await page.getByRole('spinbutton', { name: 'Rok' }).fill('2024');

  const count = page.getByRole('spinbutton', { name: /liczba transakcji/i });
  const generate = page.getByRole('button', { name: 'Generuj transakcje' });
  await count.fill('301');
  await expect(generate).toBeDisabled();
  await count.fill('3');
  await generate.click();
  await expect(page.getByRole('status')).toHaveText('Liczba zapisanych transakcji: 3.');

  await page.goto('/transactions');
  await unlockVault(page);
  const grid = page.getByRole('grid');
  const seedRows = grid.getByRole('row').filter({ hasText: '[DEMO]' });
  await expect(seedRows).toHaveCount(3);
  await expect(seedRows.filter({ hasText: '[DEMO] Zakupy spożywcze' }))
    .toContainText('01.02.2024');
  await expect(seedRows.filter({ hasText: '[DEMO] Bilet komunikacji miejskiej' }))
    .toContainText('15.02.2024');
  await expect(seedRows.filter({ hasText: '[DEMO] Kawa i ciasto' }))
    .toContainText('29.02.2024');
});

test('hides the generator link from members', async ({ page }) => {
  await setupAuthenticatedUser(page, 'Member');
  await page.goto('/settings');
  await unlockVault(page);

  await expect(page.getByRole('heading', { name: 'Ustawienia', exact: true }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Generator transakcji testowych' })).toHaveCount(0);
});
