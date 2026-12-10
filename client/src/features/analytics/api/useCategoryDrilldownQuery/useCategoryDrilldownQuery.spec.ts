import { describe, expect, it, vi } from 'vitest';

import { useCategoryDrilldownQuery } from '#features/analytics/api/useCategoryDrilldownQuery/useCategoryDrilldownQuery';
import type { computeCategoryDrilldown } from '#features/analytics/model/category-drilldown';

const mocks = vi.hoisted(() => ({
  compute: vi.fn<typeof computeCategoryDrilldown>(() => ({
    trend: { id: 'cat-food', data: [] },
    transactions: [],
  })),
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
vi.mock('#features/analytics/model/category-drilldown', () => ({
  computeCategoryDrilldown: mocks.compute,
}));

describe('useCategoryDrilldownQuery', () => {
  it('computes loaded drilldown data for the selected category', () => {
    const result = useCategoryDrilldownQuery(
      'cat-food',
      {
        metric: 'expenses',
        period: '1m',
        granularity: 'monthly',
      },
      mocks.transactions,
    );

    expect(mocks.compute).toHaveBeenCalledWith(
      mocks.transactions,
      'cat-food',
      mocks.dateRange,
      'expenses',
    );
    expect(result.status).toBe('loaded');
    if (result.status !== 'loaded') {
      throw new Error('Expected category drilldown data to load');
    }

    expect(result.data).toEqual({
      trend: { id: 'cat-food', data: [] },
      transactions: [],
    });
  });
});
