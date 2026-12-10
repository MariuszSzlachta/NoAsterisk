import type { StoredTransaction } from '#model/transaction/types';

import {
  computeDelta,
  computeTrend,
} from '#features/analytics/model/compute-delta';
import { toLocalDateStr } from '#features/analytics/model/date-range';
import {
  formatAbsoluteAmount,
  formatSignedAmount,
} from '#features/analytics/model/format-amount';
import { getValueTone } from '#features/analytics/model/kpi-computation/get-value-tone';
import { METRIC_LABEL_KEYS } from '#features/analytics/model/kpi-computation/metric-label-keys';
import { MS_PER_DAY } from '#features/analytics/model/kpi-computation/ms-per-day';
import { SIGNED_METRICS } from '#features/analytics/model/kpi-computation/signed-metrics';
import { computeMetricForPeriod } from '#features/analytics/model/metric-computation';
import type { AnalyticsKpi, MetricType } from '#features/analytics/model/types';

/**
 * Computes a single KPI for the given metric by comparing current range vs previous range.
 * The previous range is the same duration immediately before the current range.
 */
export const computeKpi = (
  transactions: readonly StoredTransaction[],
  currentRange: { readonly from: Date; readonly to: Date },
  metric: MetricType,
): AnalyticsKpi => {
  const rangeLengthMs = currentRange.to.getTime() - currentRange.from.getTime();
  const prevFrom = new Date(currentRange.from.getTime() - rangeLengthMs);
  const prevTo = new Date(currentRange.from.getTime() - MS_PER_DAY);

  const currentStr = {
    from: toLocalDateStr(currentRange.from),
    to: toLocalDateStr(currentRange.to),
  };
  const prevStr = {
    from: toLocalDateStr(prevFrom),
    to: toLocalDateStr(prevTo),
  };

  const currentTx = transactions.filter(
    (tx) => tx.date >= currentStr.from && tx.date <= currentStr.to,
  );
  const prevTx = transactions.filter(
    (tx) => tx.date >= prevStr.from && tx.date <= prevStr.to,
  );

  const currentValue = computeMetricForPeriod(
    currentTx,
    transactions,
    currentStr.to,
    metric,
  );
  const prevValue = computeMetricForPeriod(
    prevTx,
    transactions,
    prevStr.to,
    metric,
  );

  const formatFn = SIGNED_METRICS.has(metric)
    ? formatSignedAmount
    : formatAbsoluteAmount;

  return {
    label: METRIC_LABEL_KEYS[metric],
    value: formatFn(currentValue),
    valueTone: getValueTone(metric, currentValue),
    delta:
      prevTx.length > 0 ? computeDelta(currentValue, prevValue) : undefined,
    trend:
      prevTx.length > 0 ? computeTrend(currentValue, prevValue) : 'neutral',
    invertColor: metric === 'expenses',
  };
};
