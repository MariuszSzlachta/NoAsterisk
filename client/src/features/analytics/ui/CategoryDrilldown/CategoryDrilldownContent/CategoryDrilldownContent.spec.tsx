import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type {
  CategoryBreakdownFilters,
  CategoryDrilldownData,
} from '#features/analytics/model/types';
import { CategoryDrilldownContent } from '#features/analytics/ui/CategoryDrilldown/CategoryDrilldownContent/CategoryDrilldownContent';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => (key.startsWith('months.') ? `localized:${key}` : key),
  }),
}));

vi.mock('#shared/adapters/charts', () => ({
  LineChart: ({
    data,
  }: {
    readonly data: readonly {
      readonly data: readonly { readonly x: string | number | Date }[];
      readonly id: string;
    }[];
  }) => <div data-testid="line-chart">{String(data[0]?.data[0]?.x)}</div>,
}));

const filters: CategoryBreakdownFilters = {
  metric: 'expenses',
  period: '1m',
  granularity: 'monthly',
};

const data: CategoryDrilldownData = {
  trend: { id: 'Food', data: [{ x: 'months.jan:26', y: 120 }] },
  transactions: [
    { id: 'tx-1', title: 'Market', amount: 120, date: '2026-01-03' },
  ],
};

describe('CategoryDrilldownContent', () => {
  it('localizes the trend label and lists the matching transactions', () => {
    render(
      <CategoryDrilldownContent
        data={data}
        color="var(--expense)"
        filters={filters}
      />,
    );

    expect(
      screen.getByText('analytics.drilldown.trendTitle'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('analytics.drilldown.transactionsTitle'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('line-chart')).toHaveTextContent(
      'localized:months.jan:26',
    );
    expect(screen.getByText('Market')).toBeInTheDocument();
  });
});
