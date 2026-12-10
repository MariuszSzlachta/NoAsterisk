import { renderHook } from '@testing-library/react';
import type { StoredTransaction } from '#model/transaction/types';
import { beforeEach, describe, expect, it } from 'vitest';

import { useTransactionsStore } from '#features/transactions/store/useTransactionsStore';
import { useTransactionsEmpty } from '#features/transactions/ui/hooks/useTransactionsEmpty';

const storedTransaction: StoredTransaction = {
  id: 'transaction-1',
  date: '2026-01-01',
  description: 'Synthetic transaction',
  amount: -10,
  currency: 'PLN',
  contentHash: 'synthetic-hash',
  batchId: 'batch-1',
  importedAt: '2026-01-02T00:00:00.000Z',
};

describe('useTransactionsEmpty', () => {
  beforeEach(() => {
    useTransactionsStore.setState({ transactions: [] });
  });

  it('reports an empty state when the store has no transactions', () => {
    const { result } = renderHook(() => useTransactionsEmpty());

    expect(result.current.isEmpty).toBe(true);
  });

  it('reports a non-empty state when the store has a transaction', () => {
    useTransactionsStore.setState({ transactions: [storedTransaction] });

    const { result } = renderHook(() => useTransactionsEmpty());

    expect(result.current.isEmpty).toBe(false);
  });
});
