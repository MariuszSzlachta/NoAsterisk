import { MemoryRouter } from 'react-router-dom';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import type { AnalyticsFilters } from '#features/analytics/model/types';
import { useAnalyticsFiltersStore } from '#features/analytics/store/useAnalyticsFiltersStore';
import { useAnalyticsFilters } from '#features/analytics/ui/hooks/useAnalyticsFilters/useAnalyticsFilters';

const defaultFilters: AnalyticsFilters = {
  metrics: ['expenses'],
  period: '6m',
  chartType: 'line',
  granularity: 'monthly',
};
describe('useAnalyticsFilters', () => {
  beforeEach(() => {
    useAnalyticsFiltersStore.setState({
      filters: { ...defaultFilters, metrics: ['expenses'] },
    });
  });

  it('bootstraps metrics from the URL while retaining the other stored filters', async () => {
    const wrapper = ({
      children,
    }: {
      readonly children: React.ReactNode;
    }): React.JSX.Element => (
      <MemoryRouter initialEntries={Array.of('/?metric=income,savings')}>
        {children}
      </MemoryRouter>
    );
    const { result } = renderHook(() => useAnalyticsFilters(), { wrapper });

    await waitFor(() => {
      expect(result.current.filters.metrics).toEqual(['income', 'savings']);
    });
    expect(result.current.filters.period).toBe('6m');
    expect(result.current.setFilters).toBe(
      useAnalyticsFiltersStore.getState().setFilters,
    );
  });
});
