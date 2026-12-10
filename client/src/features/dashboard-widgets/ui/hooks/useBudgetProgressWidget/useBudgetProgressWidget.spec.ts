import { describe, expect, it, vi } from 'vitest';

import { useBudgetQuery } from '#features/dashboard-widgets/api/useBudgetQuery';
import type { BudgetProgressSources } from '#features/dashboard-widgets/model/types';
import { useBudgetProgressWidget } from '#features/dashboard-widgets/ui/hooks/useBudgetProgressWidget';

vi.mock('#features/dashboard-widgets/api/useBudgetQuery', () => ({
  useBudgetQuery: vi.fn<typeof useBudgetQuery>(),
}));

const mockQuery = vi.mocked(useBudgetQuery);
const EMPTY_SOURCES: BudgetProgressSources = {
  budgets: [],
  categories: [],
  transactions: [],
};

describe('useBudgetProgressWidget', () => {
  it('returns loading state when query is loading', () => {
    mockQuery.mockReturnValue({ status: 'loading' });

    const result = useBudgetProgressWidget(EMPTY_SOURCES);

    expect(result).toEqual({ status: 'loading' });
  });

  it('returns loaded state with mapped budget items', () => {
    mockQuery.mockReturnValue({
      status: 'loaded',
      data: [
        {
          label: 'Transport',
          spent: 620,
          limit: 800,
          color: 'var(--cat-transport)',
        },
      ],
    });

    const result = useBudgetProgressWidget(EMPTY_SOURCES);

    expect(result).toEqual({
      status: 'loaded',
      data: [
        {
          label: 'Transport',
          spent: 620,
          limit: 800,
          color: 'var(--cat-transport)',
        },
      ],
    });
  });
});
