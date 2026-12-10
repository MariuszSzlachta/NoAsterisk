import type { AnalyticsKpi } from '#features/analytics/model/types';

export const TREND_CLASS: Readonly<Record<AnalyticsKpi['trend'], string>> = {
  up: 'text-income',
  down: 'text-expense',
  neutral: 'text-muted-foreground',
};
