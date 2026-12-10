import type { StoredTransaction } from '#model/transaction/types';

import { MONTH_KEYS } from '#features/analytics/model/buckets';
import { matchesCategory } from '#features/analytics/model/category-drilldown/matches-category';
import { matchesMetric } from '#features/analytics/model/category-drilldown/matches-metric';
import { TREND_MONTHS } from '#features/analytics/model/category-drilldown/trend-months';
import type { CategoryBreakdownFilters } from '#features/analytics/model/types';
import type {
  ChartSeries,
  ChartSeriesDataPoint,
} from '#shared/adapters/charts';

export const buildMonthlyTrend = (
  transactions: readonly StoredTransaction[],
  categoryId: string,
  dateRange: { readonly from: string; readonly to: string },
  metric: CategoryBreakdownFilters['metric'],
  now: Date,
): ChartSeries => {
  const data: readonly ChartSeriesDataPoint[] = Array.from(
    { length: TREND_MONTHS },
    (_, index) => {
      const monthOffset = TREND_MONTHS - 1 - index;
      const month = new Date(
        now.getFullYear(),
        now.getMonth() - monthOffset,
        1,
      );
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);
      const monthStart = month.toISOString().slice(0, 10);
      const monthEndString = monthEnd.toISOString().slice(0, 10);

      const monthTotal = transactions
        .filter(
          (transaction) =>
            transaction.date >= monthStart &&
            transaction.date <= monthEndString &&
            transaction.date >= dateRange.from &&
            transaction.date <= dateRange.to &&
            matchesCategory(transaction, categoryId) &&
            matchesMetric(transaction, metric),
        )
        .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0);

      const monthKey = MONTH_KEYS[month.getMonth()];
      if (monthKey === undefined) {
        throw new RangeError('Unexpected month index while building trend');
      }

      const label = `${monthKey}:${String(month.getFullYear() % 100)}`;
      return { x: label, y: Math.round(monthTotal * 100) / 100 };
    },
  );

  return { id: categoryId, data };
};
