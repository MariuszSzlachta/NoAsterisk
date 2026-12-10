import type { AnalyticsKpiValueTone } from '#features/analytics/model/types';

export const VALUE_TONE_CLASS: Readonly<Record<AnalyticsKpiValueTone, string>> =
  {
    income: 'text-income',
    expense: 'text-expense',
    neutral: 'text-muted-foreground',
  };
