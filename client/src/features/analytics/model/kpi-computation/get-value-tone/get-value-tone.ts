import type {
  AnalyticsKpiValueTone,
  MetricType,
} from '#features/analytics/model/types';

export const getValueTone = (
  metric: MetricType,
  value: number,
): AnalyticsKpiValueTone => {
  if (metric === 'income') {
    return 'income';
  }

  if (metric === 'expenses') {
    return 'expense';
  }

  if (value > 0) {
    return 'income';
  }

  if (value < 0) {
    return 'expense';
  }

  return 'neutral';
};
