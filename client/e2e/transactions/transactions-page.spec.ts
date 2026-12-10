import { expect, test } from '@playwright/test';

import { setupAuthenticatedUser } from '../helpers/auth';

test('shows the empty state and opens the transaction form', async ({
  page,
}) => {
  await setupAuthenticatedUser(page, 'Member');
  await page.goto('/transactions');

  await expect(
    page.getByText('Brak transakcji. Zaimportuj CSV aby rozpocząć.'),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Dodaj transakcję', exact: true })
    .click();

  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Dodaj transakcję', exact: true }),
  ).toBeVisible();
});
