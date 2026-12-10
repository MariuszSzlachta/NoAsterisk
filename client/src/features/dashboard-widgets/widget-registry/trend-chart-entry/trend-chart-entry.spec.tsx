import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useTrendChartWidget } from '#features/dashboard-widgets/ui/hooks/useTrendChartWidget';
import { TrendChartEntry } from '#features/dashboard-widgets/widget-registry/trend-chart-entry';

vi.mock('#features/dashboard-widgets/ui/hooks/useTrendChartWidget', () => ({
  useTrendChartWidget: vi.fn<typeof useTrendChartWidget>(),
}));

vi.mock('#shared/adapters/charts', () => ({
  LineChart: (): React.JSX.Element => <div data-testid="trend-chart" />,
}));

const mockUseTrendChartWidget = vi.mocked(useTrendChartWidget);
const sources = { budgets: [], categories: [], transactions: [] };

describe('TrendChartEntry', () => {
  it('shows the trend title and its combined analytics destination', () => {
    mockUseTrendChartWidget.mockReturnValue({ status: 'loaded', data: [] });

    render(
      <MemoryRouter>
        <TrendChartEntry {...sources} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Przychody vs Wydatki')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Analiza →' })).toHaveAttribute(
      'href',
      '/analytics?metric=income,expenses',
    );
  });
});
