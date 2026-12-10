import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useSavingsRateQuery } from '#features/dashboard-widgets/api/useSavingsRateQuery';

const currentMonthDate = (): string =>
  `${new Date().toISOString().slice(0, 7)}-10`;

describe('useSavingsRateQuery', () => {
  it('computes the savings rate from this month’s income and expenses', () => {
    const date = currentMonthDate();
    const transactions = [
      {
        id: 'tx-income',
        date,
        description: 'Income',
        amount: 200,
        currency: 'PLN',
        contentHash: 'hash-income',
        batchId: 'batch-1',
        importedAt: `${date}T00:00:00.000Z`,
      },
      {
        id: 'tx-expense',
        date,
        description: 'Expense',
        amount: -50,
        currency: 'PLN',
        contentHash: 'hash-expense',
        batchId: 'batch-1',
        importedAt: `${date}T00:00:00.000Z`,
      },
    ];

    const { result } = renderHook(() => useSavingsRateQuery(transactions));

    expect(result.current).toMatchObject({
      status: 'loaded',
      data: { rate: 75 },
    });
  });
});
