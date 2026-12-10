import { METRIC_COLORS } from '#features/analytics/model/getSeriesColors/metric-colors';
import type { MetricType } from '#features/analytics/model/types';

export const isMetricType = (value: string): value is MetricType =>
  Object.hasOwn(METRIC_COLORS, value);
