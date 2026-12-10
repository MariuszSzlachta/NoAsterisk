import { renderHook } from '@testing-library/react';
import type { CategoryInfo } from '#model/category/types';
import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it, vi } from 'vitest';

import { useCategoryBreakdownQuery } from '#features/dashboard-widgets/api/useCategoryBreakdownQuery';
import { useCategoryDonutWidget } from '#features/dashboard-widgets/ui/hooks/useCategoryDonutWidget';

vi.mock('#features/dashboard-widgets/api/useCategoryBreakdownQuery', () => ({
  useCategoryBreakdownQuery: vi.fn<typeof useCategoryBreakdownQuery>(),
}));

const mockQuery = vi.mocked(useCategoryBreakdownQuery);
const transactions: readonly StoredTransaction[] = [];
const categories: readonly CategoryInfo[] = [];

describe('useCategoryDonutWidget', () => {
  it('groups the tail of loaded category data for the chart', () => {
    mockQuery.mockReturnValue({
      status: 'loaded',
      data: [
        { label: 'Zakupy', value: 100 },
        { label: 'Transport', value: 90 },
        { label: 'Rachunki', value: 80 },
        { label: 'Restauracje', value: 70 },
        { label: 'Subskrypcje', value: 60 },
        { label: 'Rozrywka', value: 50 },
        { label: 'Pozostałe', value: 40 },
      ],
    });

    const { result } = renderHook(() =>
      useCategoryDonutWidget(transactions, categories),
    );

    expect(result.current).toEqual({
      status: 'loaded',
      data: [
        { label: 'Zakupy', value: 100 },
        { label: 'Transport', value: 90 },
        { label: 'Rachunki', value: 80 },
        { label: 'Restauracje', value: 70 },
        { label: 'Subskrypcje', value: 60 },
        { label: 'Rozrywka', value: 50 },
        { label: 'Inne (1 kategorii)', value: 40 },
      ],
    });
  });

  it('passes through non-loaded query states', () => {
    mockQuery.mockReturnValue({ status: 'loading' });

    const { result } = renderHook(() =>
      useCategoryDonutWidget(transactions, categories),
    );

    expect(result.current).toEqual({ status: 'loading' });
  });
});
