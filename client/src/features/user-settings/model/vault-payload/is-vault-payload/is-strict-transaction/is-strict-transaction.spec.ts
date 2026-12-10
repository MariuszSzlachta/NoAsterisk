import { describe, expect, it } from 'vitest';

import { isStrictTransaction } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-transaction';
import type { VaultTransactionRecord } from '#features/user-settings/model/vault-payload/types';

const validTransaction: VaultTransactionRecord = {
  id: 'transaction-1',
  date: '2026-01-01',
  description: 'Synthetic transaction',
  amount: -10,
  currency: 'PLN',
  contentHash: 'synthetic-hash',
  batchId: 'batch-1',
  importedAt: '2026-01-02T00:00:00.000Z',
};

describe('isStrictTransaction', () => {
  it('accepts a transaction with the required fields', () => {
    expect(isStrictTransaction(validTransaction)).toBe(true);
  });

  it('rejects invalid date values', () => {
    const invalidTransaction: object = {
      ...validTransaction,
      importedAt: 'not-a-date',
    };

    expect(isStrictTransaction(invalidTransaction)).toBe(false);
  });

  it('rejects fields outside the transaction contract', () => {
    const transactionWithExtraField: object = {
      ...validTransaction,
      diagnosticLabel: 'not part of the transaction contract',
    };

    expect(isStrictTransaction(transactionWithExtraField)).toBe(false);
  });
});
