import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { AnalyticsFilters } from '#features/analytics/model/types';
import { AnalyticsFilterControls } from '#features/analytics/ui/AnalyticsFilterControls/AnalyticsFilterControls';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const filters: AnalyticsFilters = {
  metrics: ['expenses'],
  period: '6m',
  chartType: 'line',
  granularity: 'monthly',
};
const mobileFilters: AnalyticsFilters = {
  ...filters,
  metrics: ['expenses'],
};

describe('AnalyticsFilterControls', () => {
  it('renders mobile controls and emits a selected period', () => {
    const onFiltersChange = vi.fn<(nextFilters: AnalyticsFilters) => void>();
    render(
      <AnalyticsFilterControls
        filters={mobileFilters}
        onFiltersChange={onFiltersChange}
        variant="mobile"
      />,
    );

    expect(
      screen.getByRole('button', { name: 'analytics.metrics.expenses' }),
    ).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(
      screen.getByRole('button', { name: 'analytics.periods.3m' }),
    );
    expect(onFiltersChange).toHaveBeenCalledWith({
      ...mobileFilters,
      period: '3m',
    });
  });
});
