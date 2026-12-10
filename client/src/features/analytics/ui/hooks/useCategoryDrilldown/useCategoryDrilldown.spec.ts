import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it, vi } from 'vitest';

import type { useCategoryDrilldownQuery } from '#features/analytics/api/useCategoryDrilldownQuery';
import type { CategoryBreakdownFilters } from '#features/analytics/model/types';
import { useCategoryDrilldown } from '#features/analytics/ui/hooks/useCategoryDrilldown/useCategoryDrilldown';

const query = vi.hoisted(() =>
  vi.fn<typeof useCategoryDrilldownQuery>(() => ({
    status: 'loaded',
    data: {
      trend: { id: 'cat-food', data: [] },
      transactions: [],
    },
  })),
);

vi.mock('#features/analytics/api/useCategoryDrilldownQuery', () => ({
  useCategoryDrilldownQuery: query,
}));

describe('useCategoryDrilldown', () => {
  it('forwards category and filters to the query hook', () => {
    const filters: CategoryBreakdownFilters = {
      metric: 'expenses',
      period: '1m',
      granularity: 'monthly',
    };
    const transactions: readonly StoredTransaction[] = [];

    expect(useCategoryDrilldown('cat-food', filters, transactions)).toEqual({
      status: 'loaded',
      data: {
        trend: { id: 'cat-food', data: [] },
        transactions: [],
      },
    });
    expect(query).toHaveBeenCalledWith('cat-food', filters, transactions);
  });
});
