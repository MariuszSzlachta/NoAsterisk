import type { CategoryInfo } from '#model/category/types';
import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it, vi } from 'vitest';

import { useRecentTransactionsQuery } from '#features/dashboard-widgets/api/useRecentTransactionsQuery';
import { useRecentTransactionsWidget } from '#features/dashboard-widgets/ui/hooks/useRecentTransactionsWidget';
import { getArrayEntry } from '#shared/lib/get-array-entry';

vi.mock('#features/dashboard-widgets/api/useRecentTransactionsQuery', () => ({
  useRecentTransactionsQuery: vi.fn<typeof useRecentTransactionsQuery>(),
}));

const mockQuery = vi.mocked(useRecentTransactionsQuery);
const transactions: readonly StoredTransaction[] = [];
const categories: readonly CategoryInfo[] = [];

describe('useRecentTransactionsWidget', () => {
  it('returns loading state when query is loading', () => {
    mockQuery.mockReturnValue({ status: 'loading' });

    const result = useRecentTransactionsWidget(transactions, categories);

    expect(result).toEqual({ status: 'loading' });
  });

  it('returns loaded state with mapped transactions', () => {
    mockQuery.mockReturnValue({
      status: 'loaded',
      data: [
        {
          id: '1',
          merchant: 'SHOP',
          category: 'Zakupy',
          date: '27 cze',
          amount: '−50 zł',
          direction: 'expense',
        },
      ],
    });

    const result = useRecentTransactionsWidget(transactions, categories);
    expect(result.status).toBe('loaded');
    const data = result.status === 'loaded' ? result.data : [];

    expect(data).toHaveLength(1);
    expect(getArrayEntry(data, 0).merchant).toBe('SHOP');
    expect(getArrayEntry(data, 0).direction).toBe('expense');
  });
});
