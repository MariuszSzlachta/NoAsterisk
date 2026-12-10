import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useCategoryBreakdownQuery } from '#features/dashboard-widgets/api/useCategoryBreakdownQuery/useCategoryBreakdownQuery';

const currentMonthDate = (day: string): string =>
  `${new Date().toISOString().slice(0, 7)}-${day}`;

describe('useCategoryBreakdownQuery', () => {
  it('returns category labels instead of category ids', () => {
    const categories = [
      {
        id: 'cat-groceries',
        label: 'Zakupy spożywcze',
        color: '#4ade80',
      },
    ];
    const transactions = [
      {
        id: 'tx-1',
        date: currentMonthDate('10'),
        description: 'Sklep',
        amount: -125,
        currency: 'PLN',
        categoryId: 'cat-groceries',
        contentHash: 'hash-1',
        batchId: 'batch-1',
        importedAt: currentMonthDate('10'),
      },
    ];

    const { result } = renderHook(() =>
      useCategoryBreakdownQuery(transactions, categories),
    );

    expect(result.current).toEqual({
      status: 'loaded',
      data: [{ label: 'Zakupy spożywcze', value: 125 }],
    });
  });

  it('uses default category labels when the category store is empty', () => {
    const transactions = [
      {
        id: 'tx-1',
        date: currentMonthDate('10'),
        description: 'Sklep',
        amount: -125,
        currency: 'PLN',
        categoryId: 'cat-groceries',
        contentHash: 'hash-1',
        batchId: 'batch-1',
        importedAt: currentMonthDate('10'),
      },
    ];

    const { result } = renderHook(() =>
      useCategoryBreakdownQuery(transactions, []),
    );

    expect(result.current).toMatchObject({
      status: 'loaded',
      data: [{ label: 'Spożywcze' }],
    });
  });
});
