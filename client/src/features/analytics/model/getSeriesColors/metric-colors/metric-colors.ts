import type { MetricType } from '#features/analytics/model/types';

export const METRIC_COLORS: Readonly<Record<MetricType, string>> = {
  balance: 'var(--primary)',
  income: 'var(--income)',
  expenses: 'var(--expense)',
  savings: 'var(--warning)',
};
