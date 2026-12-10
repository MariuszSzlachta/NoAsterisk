import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useTrendQuery } from '#features/dashboard-widgets/api/useTrendQuery';

const currentMonthDate = (): string =>
  `${new Date().toISOString().slice(0, 7)}-10`;

describe('useTrendQuery', () => {
  it('returns six monthly income and expense points', () => {
    const date = currentMonthDate();
    const transactions = [
      {
        id: 'tx-income',
        date,
        description: 'Income',
        amount: 80,
        currency: 'PLN',
        contentHash: 'hash-income',
        batchId: 'batch-1',
        importedAt: `${date}T00:00:00.000Z`,
      },
      {
        id: 'tx-expense',
        date,
        description: 'Expense',
        amount: -20,
        currency: 'PLN',
        contentHash: 'hash-expense',
        batchId: 'batch-1',
        importedAt: `${date}T00:00:00.000Z`,
      },
    ];

    const { result } = renderHook(() => useTrendQuery(transactions));

    expect(result.current.status).toBe('loaded');
    if (result.current.status !== 'loaded') {
      throw new Error('Expected trend data to be loaded');
    }

    expect(result.current.data).toHaveLength(2);
    expect(result.current.data[0]?.data).toHaveLength(6);
    expect(result.current.data[0]?.data.at(-1)?.y).toBe(80);
    expect(result.current.data[1]?.data.at(-1)?.y).toBe(20);
  });
});
