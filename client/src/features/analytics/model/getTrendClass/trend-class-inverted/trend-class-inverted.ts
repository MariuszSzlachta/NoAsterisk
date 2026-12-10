import type { AnalyticsKpi } from '#features/analytics/model/types';

export const TREND_CLASS_INVERTED: Readonly<
  Record<AnalyticsKpi['trend'], string>
> = {
  up: 'text-expense',
  down: 'text-income',
  neutral: 'text-muted-foreground',
};
