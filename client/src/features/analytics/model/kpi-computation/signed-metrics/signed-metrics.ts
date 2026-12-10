import type { MetricType } from '#features/analytics/model/types';

export const SIGNED_METRICS: ReadonlySet<MetricType> = new Set([
  'balance',
  'savings',
]);
