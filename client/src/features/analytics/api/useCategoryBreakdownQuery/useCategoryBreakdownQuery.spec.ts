import { describe, expect, it, vi } from 'vitest';

import { useCategoryBreakdownQuery } from '#features/analytics/api/useCategoryBreakdownQuery/useCategoryBreakdownQuery';
import type { CategoryBreakdownItem } from '#features/analytics/model/types';

const mocks = vi.hoisted(() => ({
  compute: vi.fn<() => readonly CategoryBreakdownItem[]>(() => [
    {
      categoryId: 'cat-food',
      categoryLabelKey: 'cat-food',
      amount: 10,
      percentage: 100,
    },
  ]),
  dateRange: { from: '2026-09-01', to: '2026-09-30' },
  transactions: [
    {
      id: 'transaction-1',
      date: '2026-09-10',
      description: 'Groceries',
      amount: -10,
      currency: 'PLN',
      contentHash: 'hash-1',
      batchId: 'batch-1',
      importedAt: '2026-09-10T00:00:00.000Z',
    },
  ],
}));
vi.mock('#features/analytics/model/date-range', () => ({
  getDateRange: () => mocks.dateRange,
}));
vi.mock('#features/analytics/model/category-breakdown', () => ({
  computeCategoryBreakdown: mocks.compute,
}));

describe('useCategoryBreakdownQuery', () => {
  it('computes loaded breakdown data from transactions and filters', () => {
    const result = useCategoryBreakdownQuery(
      {
        metric: 'expenses',
        period: '1m',
        granularity: 'monthly',
      },
      mocks.transactions,
    );

    expect(mocks.compute).toHaveBeenCalledWith(
      mocks.transactions,
      mocks.dateRange,
      'expenses',
    );
    expect(result).toEqual({
      status: 'loaded',
      data: [
        {
          categoryId: 'cat-food',
          categoryLabelKey: 'cat-food',
          amount: 10,
          percentage: 100,
        },
      ],
    });
  });
});
