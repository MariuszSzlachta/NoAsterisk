import { describe, expect, it } from 'vitest';

import { isStrictBudgetPeriod } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-budget-period';
import type { VaultBudgetPeriod } from '#features/user-settings/model/vault-payload/types';

describe('isStrictBudgetPeriod', () => {
  it.each<VaultBudgetPeriod>([
    { type: 'monthly' },
    { type: 'yearly' },
    {
      type: 'custom',
      dateFrom: '2026-01-01',
      dateTo: '2026-01-31',
    },
  ])('accepts a supported budget period', (period) => {
    expect(isStrictBudgetPeriod(period)).toBe(true);
  });

  it('rejects invalid dates in a custom period', () => {
    const invalidPeriod: object = {
      type: 'custom',
      dateFrom: 'not-a-date',
      dateTo: '2026-01-31',
    };

    expect(isStrictBudgetPeriod(invalidPeriod)).toBe(false);
  });

  it('rejects fields outside a monthly period', () => {
    const periodWithExtraField: object = {
      type: 'monthly',
      dateFrom: '2026-01-01',
    };

    expect(isStrictBudgetPeriod(periodWithExtraField)).toBe(false);
  });
});
