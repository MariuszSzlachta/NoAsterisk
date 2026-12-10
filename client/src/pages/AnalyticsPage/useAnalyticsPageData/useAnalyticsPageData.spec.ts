import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAnalyticsPageData } from '#pages/AnalyticsPage/useAnalyticsPageData/useAnalyticsPageData';
import {
  useAnalyticsFilters,
  useAnalyticsQuery,
  type AnalyticsFilters,
} from '#features/analytics';

const DEFAULT_FILTERS: AnalyticsFilters = {
  metrics: ['expenses', 'income'],
  period: '1m',
  chartType: 'line',
  granularity: 'daily',
};

const mocks = vi.hoisted(() => ({
  setFilters: vi.fn<(filters: AnalyticsFilters) => void>(),
  useFilters: vi.fn<typeof useAnalyticsFilters>(),
  useQuery: vi.fn<typeof useAnalyticsQuery>(),
}));

vi.mock('#features/analytics', () => ({
  useAnalyticsFilters: mocks.useFilters,
  useAnalyticsQuery: mocks.useQuery,
}));

describe('useAnalyticsPageData', () => {
  beforeEach(() => {
    mocks.useFilters.mockReturnValue({
      filters: DEFAULT_FILTERS,
      setFilters: mocks.setFilters,
    });
    mocks.useQuery.mockReturnValue({ status: 'loading' });
  });

  it('returns filters from useAnalyticsFilters', () => {
    const { result } = renderHook(() => useAnalyticsPageData());

    expect(result.current.filters.metrics).toEqual(['expenses', 'income']);
    expect(result.current.filters.period).toBe('1m');
    expect(result.current.filters.chartType).toBe('line');
    expect(result.current.filters.granularity).toBe('daily');
  });

  it('returns setFilters function', () => {
    const { result } = renderHook(() => useAnalyticsPageData());

    expect(result.current.setFilters).toBe(mocks.setFilters);
  });

  it('returns query state from useAnalyticsQuery', () => {
    const { result } = renderHook(() => useAnalyticsPageData());

    expect(result.current.state).toEqual({ status: 'loading' });
  });

  it('computes breakdownFilters when expenses metric is present', () => {
    const { result } = renderHook(() => useAnalyticsPageData());

    expect(result.current.breakdownFilters).toEqual({
      metric: 'expenses',
      period: '1m',
      granularity: 'daily',
    });
  });

  it('picks first matching breakdown metric (expenses over income)', () => {
    const { result } = renderHook(() => useAnalyticsPageData());

    // expenses comes first in the array → it's selected
    expect(result.current.breakdownFilters?.metric).toBe('expenses');
  });

  it('returns undefined breakdownFilters when no expenses/income metric', () => {
    mocks.useFilters.mockReturnValue({
      filters: { ...DEFAULT_FILTERS, metrics: ['balance', 'savings'] },
      setFilters: mocks.setFilters,
    });

    const { result } = renderHook(() => useAnalyticsPageData());

    expect(result.current.breakdownFilters).toBeUndefined();
  });
});
