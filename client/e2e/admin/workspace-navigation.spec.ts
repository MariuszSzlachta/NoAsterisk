import { expect, test } from '@playwright/test';

import { setupAdminApiMocks, setupAuthenticatedUser } from '../helpers/auth';

test('switches between standard workspace screens and administrator tools', async ({ page }) => {
  await setupAuthenticatedUser(page, 'Superuser');
  await setupAdminApiMocks(page);

  const switcher = page.getByRole('navigation', { name: 'Obszar aplikacji' });
  const user = switcher.getByRole('link', { name: 'Użytkownik' });
  const admin = switcher.getByRole('link', { name: 'Administrator' });

  await expect(user).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('link', { name: 'Reguły', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Importuj CSV', exact: true })).toBeVisible();

  await admin.click();
  await expect(admin).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('tab', { name: 'Dane testowe' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Reguły', exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Importuj CSV', exact: true })).toHaveCount(0);

  await user.click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole('link', { name: 'Transakcje', exact: true }).click();
  await expect(page).toHaveURL(/\/transactions$/);
  await expect(user).toHaveAttribute('aria-current', 'location');
});

test('keeps the area switcher usable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setupAuthenticatedUser(page, 'Superuser');
  await setupAdminApiMocks(page);

  const switcher = page.getByRole('navigation', { name: 'Obszar aplikacji' });
  await switcher.getByRole('link', { name: 'Administrator' }).click();
  await expect(page.getByRole('tab', { name: 'Dane testowe' })).toBeVisible();
  await switcher.getByRole('link', { name: 'Użytkownik' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});
