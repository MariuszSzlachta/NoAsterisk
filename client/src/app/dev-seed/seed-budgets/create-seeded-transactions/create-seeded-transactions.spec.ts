import { describe, expect, it } from 'vitest';

import { createSeededTransactions } from '#app/dev-seed/seed-budgets/create-seeded-transactions';

describe('createSeededTransactions', () => {
  it('creates transactions dated in the supplied month', () => {
    const now = new Date('2026-09-20T12:34:56.000Z');
    const transactions = createSeededTransactions(now);

    expect(transactions).toHaveLength(23);
    expect(transactions[0]).toMatchObject({
      id: 'tx-b-001',
      date: '2026-09-02',
      importedAt: now.toISOString(),
    });
    expect(transactions.at(-1)?.date).toBe('2026-09-08');
  });
});
