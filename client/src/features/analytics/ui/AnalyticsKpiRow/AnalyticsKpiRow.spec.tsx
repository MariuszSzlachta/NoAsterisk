import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { AnalyticsKpi } from '#features/analytics/model/types';
import { AnalyticsKpiRow } from '#features/analytics/ui/AnalyticsKpiRow/AnalyticsKpiRow';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const kpis: readonly AnalyticsKpi[] = [
  {
    label: 'Przychód',
    value: '5 000,00 zł',
    valueTone: 'income',
    delta: '+25,0%',
    trend: 'up',
    invertColor: false,
  },
  {
    label: 'Wydatki',
    value: '2 000,00 zł',
    valueTone: 'expense',
    delta: '-10,0%',
    trend: 'down',
    invertColor: true,
  },
  {
    label: 'Saldo',
    value: '3 000,00 zł',
    valueTone: 'income',
    delta: '0,0%',
    trend: 'neutral',
  },
];

const getAt = <T,>(values: readonly T[], index: number): T => {
  const value = values[index];
  if (value === undefined) {
    throw new Error(`Missing item at index ${String(index)}`);
  }

  return value;
};
const INCOME_KPIS: readonly AnalyticsKpi[] = [getAt(kpis, 0)];
const EXPENSE_KPIS: readonly AnalyticsKpi[] = [getAt(kpis, 1)];
const NEUTRAL_KPIS: readonly AnalyticsKpi[] = [getAt(kpis, 2)];
const NO_KPIS: readonly AnalyticsKpi[] = [];
const NEGATIVE_SAVINGS_KPIS: readonly AnalyticsKpi[] = [
  {
    label: 'Oszczędności',
    value: '-506,54 zł',
    valueTone: 'expense',
    trend: 'neutral',
  },
];

describe('AnalyticsKpiRow', () => {
  it('renders one card per KPI', () => {
    render(<AnalyticsKpiRow kpis={kpis} />);

    expect(screen.getByText('Przychód')).toBeInTheDocument();
    expect(screen.getByText('Wydatki')).toBeInTheDocument();
    expect(screen.getByText('Saldo')).toBeInTheDocument();
  });

  it('renders values', () => {
    render(<AnalyticsKpiRow kpis={kpis} />);

    expect(screen.getByText('5 000,00 zł')).toBeInTheDocument();
    expect(screen.getByText('2 000,00 zł')).toBeInTheDocument();
  });

  it('renders deltas with vs period text', () => {
    render(<AnalyticsKpiRow kpis={kpis} />);

    expect(
      screen.getByText('+25,0% analytics.kpi.vsPreviousPeriod'),
    ).toBeInTheDocument();
  });

  it('applies text-income class for trend up (non-inverted)', () => {
    const { container } = render(<AnalyticsKpiRow kpis={INCOME_KPIS} />);

    const valueEl = container.querySelector('.text-income');
    expect(valueEl).toBeInTheDocument();
  });

  it('applies text-income class for trend down with invertColor (expenses going down is good)', () => {
    const { container } = render(<AnalyticsKpiRow kpis={EXPENSE_KPIS} />);

    // invertColor=true + trend=down → text-income
    const incomeEl = container.querySelector('.text-income');
    expect(incomeEl).toBeInTheDocument();
  });

  it('applies text-muted-foreground for neutral trend', () => {
    const { container } = render(<AnalyticsKpiRow kpis={NEUTRAL_KPIS} />);

    const neutralEl = container.querySelector('.text-muted-foreground');
    expect(neutralEl).toBeInTheDocument();
  });

  it('renders empty when no KPIs', () => {
    const { container } = render(<AnalyticsKpiRow kpis={NO_KPIS} />);
    const cards = container.querySelectorAll('.p-4');
    expect(cards).toHaveLength(0);
  });

  it('keeps the KPI value tone when there is no comparison', () => {
    const { container } = render(
      <AnalyticsKpiRow kpis={NEGATIVE_SAVINGS_KPIS} />,
    );

    expect(container.querySelector('.text-expense')).toBeInTheDocument();
    expect(container.querySelector('.text-xs.font-medium')).toBeNull();
  });
});
