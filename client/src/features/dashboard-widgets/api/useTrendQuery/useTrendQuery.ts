import type { StoredTransaction } from '#model/transaction/types';

import { MONTH_LABELS } from '#features/dashboard-widgets/api/useTrendQuery/month-labels';
import { MONTHS_TO_SHOW } from '#features/dashboard-widgets/api/useTrendQuery/months-to-show';
import type { ChartSeries } from '#shared/adapters/charts';
import type { QueryState } from '#shared/api';

export const useTrendQuery = (
  transactions: ReadonlyArray<StoredTransaction>,
): QueryState<readonly ChartSeries[]> => {
  const now = new Date();
  const months: ReadonlyArray<{
    readonly label: string;
    readonly start: string;
    readonly end: string;
  }> = Array.from({ length: MONTHS_TO_SHOW }, (_, index) => {
    const i = MONTHS_TO_SHOW - 1 - index;
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    return {
      label: MONTH_LABELS[d.getMonth()] ?? '',
      start: d.toISOString().slice(0, 10),
      end: end.toISOString().slice(0, 10),
    };
  });

  const incomeSeries = months.map((m) => ({
    x: m.label,
    y: transactions
      .filter((tx) => tx.date >= m.start && tx.date <= m.end && tx.amount > 0)
      .reduce((sum, tx) => sum + tx.amount, 0),
  }));

  const expenseSeries = months.map((m) => ({
    x: m.label,
    y: Math.abs(
      transactions
        .filter((tx) => tx.date >= m.start && tx.date <= m.end && tx.amount < 0)
        .reduce((sum, tx) => sum + tx.amount, 0),
    ),
  }));

  const data: readonly ChartSeries[] = [
    { id: 'Przychody', data: incomeSeries },
    { id: 'Wydatki', data: expenseSeries },
  ];

  return { status: 'loaded', data };
};
