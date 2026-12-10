import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useCategoryLegend } from '#features/dashboard-widgets/ui/CategoryDonutWidget/useCategoryLegend';
import type { ChartDataPoint } from '#shared/adapters/charts';

const EMPTY_DATA: readonly ChartDataPoint[] = [];
const COLORS: readonly string[] = ['#111111', '#222222'];

describe('useCategoryLegend', () => {
  it('returns no legend items when the total is zero', () => {
    const data: readonly ChartDataPoint[] = [{ label: 'Zakupy', value: 0 }];

    const { result } = renderHook(() => useCategoryLegend(data, COLORS));

    expect(result.current).toEqual([]);
  });

  it('calculates rounded shares and assigns colors to regular and grouped items', () => {
    const data: readonly ChartDataPoint[] = [
      { label: 'Zakupy', value: 1 },
      { label: 'Transport', value: 1 },
      { label: 'Inne (3)', value: 1 },
    ];

    const { result } = renderHook(() => useCategoryLegend(data, COLORS));

    expect(result.current).toEqual([
      {
        label: 'Zakupy',
        percent: 33,
        color: '#111111',
        isGrouped: false,
      },
      {
        label: 'Transport',
        percent: 33,
        color: '#222222',
        isGrouped: false,
      },
      {
        label: 'Inne (3)',
        percent: 33,
        color: 'var(--fg-subtle)',
        isGrouped: true,
      },
    ]);
  });

  it('returns an empty legend when input data is empty', () => {
    const { result } = renderHook(() => useCategoryLegend(EMPTY_DATA, COLORS));

    expect(result.current).toEqual([]);
  });
});
