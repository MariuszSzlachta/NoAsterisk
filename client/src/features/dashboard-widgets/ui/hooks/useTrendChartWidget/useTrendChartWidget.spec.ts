import { renderHook } from '@testing-library/react';
import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it, vi } from 'vitest';

import { useTrendQuery } from '#features/dashboard-widgets/api/useTrendQuery';
import { useTrendChartWidget } from '#features/dashboard-widgets/ui/hooks/useTrendChartWidget';
import type { ChartSeries } from '#shared/adapters/charts';
import type { QueryState } from '#shared/api';

vi.mock('#features/dashboard-widgets/api/useTrendQuery', () => ({
  useTrendQuery: vi.fn<typeof useTrendQuery>(),
}));

const mockUseTrendQuery = vi.mocked(useTrendQuery);
const transactions: readonly StoredTransaction[] = [];

describe('useTrendChartWidget', () => {
  it('preserves trend series from a loaded query', () => {
    const series: readonly ChartSeries[] = [
      { id: 'Przychody', data: [{ x: 'Sty', y: 1_200 }] },
    ];
    mockUseTrendQuery.mockReturnValue({ status: 'loaded', data: series });

    const { result } = renderHook(() => useTrendChartWidget(transactions));
    const forwardedData =
      result.current.status === 'loaded' ? result.current.data : undefined;

    expect(result.current.status).toBe('loaded');
    expect(forwardedData).toBe(series);
  });

  it('forwards a non-loaded query state unchanged', () => {
    const state: QueryState<readonly ChartSeries[]> = {
      status: 'error',
      error: 'Wykres jest niedostępny',
    };
    mockUseTrendQuery.mockReturnValue(state);

    const { result } = renderHook(() => useTrendChartWidget(transactions));

    expect(result.current).toBe(state);
  });
});
