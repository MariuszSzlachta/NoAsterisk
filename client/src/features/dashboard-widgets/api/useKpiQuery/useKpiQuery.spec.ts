import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useKpiQuery } from '#features/dashboard-widgets/api/useKpiQuery';

const currentMonthDate = (): string =>
  `${new Date().toISOString().slice(0, 7)}-10`;

describe('useKpiQuery', () => {
  it('returns all KPI entries with computed current-month amounts', () => {
    const date = currentMonthDate();
    const transactions = [
      {
        id: 'tx-income',
        date,
        description: 'Income',
        amount: 100,
        currency: 'PLN',
        contentHash: 'hash-income',
        batchId: 'batch-1',
        importedAt: `${date}T00:00:00.000Z`,
      },
      {
        id: 'tx-expense',
        date,
        description: 'Expense',
        amount: -30,
        currency: 'PLN',
        contentHash: 'hash-expense',
        batchId: 'batch-1',
        importedAt: `${date}T00:00:00.000Z`,
      },
    ];

    const { result } = renderHook(() => useKpiQuery(transactions));

    expect(result.current.status).toBe('loaded');
    if (result.current.status !== 'loaded') {
      throw new Error('Expected KPI data to be loaded');
    }

    expect(result.current.data.map(({ id }) => id)).toEqual([
      'balance',
      'income',
      'expenses',
      'savings',
    ]);
    expect(
      result.current.data.find(({ id }) => id === 'income')?.value,
    ).not.toBe('0');
  });
});
