import { act, renderHook } from '@testing-library/react';
import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it, vi } from 'vitest';

import type { CategoryBreakdownFilters } from '#features/analytics/model/types';
import { useCategoryBreakdown } from '#features/analytics/ui/hooks/useCategoryBreakdown/useCategoryBreakdown';

vi.mock('#features/analytics/api/useCategoryBreakdownQuery', () => ({
  useCategoryBreakdownQuery: () => ({
    status: 'loaded',
    data: [
      {
        categoryId: 'cat-groceries',
        categoryLabelKey: 'categories.groceries',
        amount: 300,
        percentage: 60,
      },
      {
        categoryId: 'cat-transport',
        categoryLabelKey: 'categories.transport',
        amount: 200,
        percentage: 40,
      },
    ],
  }),
}));

const filters: CategoryBreakdownFilters = {
  metric: 'expenses',
  period: '6m',
  granularity: 'monthly',
};
const transactions: readonly StoredTransaction[] = [];

describe('useCategoryBreakdown', () => {
  it('returns loaded state from query', () => {
    const { result } = renderHook(() =>
      useCategoryBreakdown(filters, transactions),
    );
    expect(result.current.state.status).toBe('loaded');
  });

  it('initially has no selected category', () => {
    const { result } = renderHook(() =>
      useCategoryBreakdown(filters, transactions),
    );
    expect(result.current.selectedCategoryId).toBeUndefined();
  });

  it('selects category on click', () => {
    const { result } = renderHook(() =>
      useCategoryBreakdown(filters, transactions),
    );

    act(() => {
      result.current.createCategoryClickHandler('cat-groceries')();
    });

    expect(result.current.selectedCategoryId).toBe('cat-groceries');
  });

  it('deselects category on second click (toggle)', () => {
    const { result } = renderHook(() =>
      useCategoryBreakdown(filters, transactions),
    );

    act(() => {
      result.current.createCategoryClickHandler('cat-groceries')();
    });
    act(() => {
      result.current.createCategoryClickHandler('cat-groceries')();
    });

    expect(result.current.selectedCategoryId).toBeUndefined();
  });

  it('switches to different category on click', () => {
    const { result } = renderHook(() =>
      useCategoryBreakdown(filters, transactions),
    );

    act(() => {
      result.current.createCategoryClickHandler('cat-groceries')();
    });
    act(() => {
      result.current.createCategoryClickHandler('cat-transport')();
    });

    expect(result.current.selectedCategoryId).toBe('cat-transport');
  });

  it('closes drilldown via handleDrilldownClose', () => {
    const { result } = renderHook(() =>
      useCategoryBreakdown(filters, transactions),
    );

    act(() => {
      result.current.createCategoryClickHandler('cat-groceries')();
    });
    act(() => {
      result.current.handleDrilldownClose();
    });

    expect(result.current.selectedCategoryId).toBeUndefined();
  });
});
