import { METRIC_COLORS } from '#features/analytics/model/getSeriesColors/metric-colors';
import type { MetricType } from '#features/analytics/model/types';

export const getMetricColors = (
  metrics: readonly MetricType[],
): readonly string[] => metrics.map((metric) => METRIC_COLORS[metric]);
