import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useRecentTransactionsQuery } from '#features/dashboard-widgets/api/useRecentTransactionsQuery';

const currentMonthDate = (): string =>
  `${new Date().toISOString().slice(0, 7)}-10`;

describe('useRecentTransactionsQuery', () => {
  it('returns newest transactions with merchant and direction fields', () => {
    const date = currentMonthDate();
    const transactions = [
      {
        id: 'tx-1',
        date,
        description: 'Market\nAdditional details',
        amount: -25,
        currency: 'PLN',
        contentHash: 'hash-1',
        batchId: 'batch-1',
        importedAt: `${date}T00:00:00.000Z`,
      },
    ];

    const { result } = renderHook(() =>
      useRecentTransactionsQuery(transactions, []),
    );

    expect(result.current).toMatchObject({
      status: 'loaded',
      data: [{ id: 'tx-1', merchant: 'Market', direction: 'expense' }],
    });
  });
});
