import type { StoredTransaction } from '#model/transaction/types';

import { getBuckets } from '#features/analytics/model/buckets';
import {
  getDateRangeAsDate,
  toLocalDateStr,
} from '#features/analytics/model/date-range';
import { computeKpi } from '#features/analytics/model/kpi-computation';
import { computeMetricForBucket } from '#features/analytics/model/metric-computation';
import type {
  AnalyticsFilters,
  AnalyticsKpi,
  AnalyticsSeries,
} from '#features/analytics/model/types';
import type { QueryState } from '#shared/api';

interface AnalyticsData {
  readonly series: readonly AnalyticsSeries[];
  readonly kpis: readonly AnalyticsKpi[];
}

/**
 * Provides analytics data (chart series + KPIs) computed from local transactions.
 * All computation is delegated to model/ pure functions.
 */
export const useAnalyticsQuery = (
  filters: AnalyticsFilters,
  transactions: ReadonlyArray<StoredTransaction>,
): QueryState<AnalyticsData> => {
  const range = getDateRangeAsDate(filters.period);
  const rangeFrom = toLocalDateStr(range.from);
  const rangeTo = toLocalDateStr(range.to);

  const filteredTransactions = transactions.filter(
    (tx) => tx.date >= rangeFrom && tx.date <= rangeTo,
  );

  const buckets = getBuckets(range.from, range.to, filters.granularity);

  const series: readonly AnalyticsSeries[] = filters.metrics.map((metric) => ({
    id: metric,
    data: buckets.map((bucket) => ({
      x: bucket.label,
      y: computeMetricForBucket(
        filteredTransactions,
        bucket,
        metric,
        transactions,
      ),
    })),
  }));

  const kpis: readonly AnalyticsKpi[] = filters.metrics.map((metric) =>
    computeKpi(transactions, range, metric),
  );

  return { status: 'loaded', data: { series, kpis } };
};
