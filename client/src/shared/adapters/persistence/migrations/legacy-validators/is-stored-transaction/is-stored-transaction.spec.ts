import { describe, expect, it } from 'vitest';

import { isStoredTransaction } from '#shared/adapters/persistence/migrations/legacy-validators/is-stored-transaction';

describe('isStoredTransaction', () => {
  it('accepts optional string fields and rejects a missing required field', () => {
    const transaction = {
      id: 'transaction-1',
      date: '2026-01-02',
      description: 'Groceries',
      amount: -42.5,
      currency: 'PLN',
      contentHash: 'content-hash',
      batchId: 'batch-1',
      importedAt: '2026-01-02T10:00:00.000Z',
    };

    expect(isStoredTransaction(transaction)).toBe(true);
    expect(
      isStoredTransaction({ ...transaction, accountName: 'Osobiste' }),
    ).toBe(true);
    expect(isStoredTransaction({ ...transaction, amount: Number.NaN })).toBe(
      false,
    );
    expect(
      isStoredTransaction({
        id: 'transaction-1',
        date: '2026-01-02',
        description: 'Groceries',
        amount: -42.5,
        currency: 'PLN',
        contentHash: 'content-hash',
        importedAt: '2026-01-02T10:00:00.000Z',
      }),
    ).toBe(false);
  });
});
