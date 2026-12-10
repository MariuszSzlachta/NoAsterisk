import type { MetricType } from '#features/analytics/model/types';

export const METRIC_LABEL_KEYS: Readonly<Record<MetricType, string>> = {
  balance: 'analytics.kpi.balance',
  income: 'analytics.kpi.income',
  expenses: 'analytics.kpi.expenses',
  savings: 'analytics.kpi.savings',
};
