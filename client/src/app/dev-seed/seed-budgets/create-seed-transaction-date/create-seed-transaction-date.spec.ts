import { describe, expect, it } from 'vitest';

import { createSeedTransactionDate } from '#app/dev-seed/seed-budgets/create-seed-transaction-date';

describe('createSeedTransactionDate', () => {
  it('creates a zero-padded date in the supplied month', () => {
    expect(
      createSeedTransactionDate(new Date('2026-09-10T12:00:00.000Z'), 2),
    ).toBe('2026-09-02');
  });
});
