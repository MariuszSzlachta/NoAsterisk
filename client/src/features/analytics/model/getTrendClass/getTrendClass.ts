import { TREND_CLASS } from '#features/analytics/model/getTrendClass/trend-class';
import { TREND_CLASS_INVERTED } from '#features/analytics/model/getTrendClass/trend-class-inverted';
import type { AnalyticsKpi } from '#features/analytics/model/types';

export const getTrendClass = (
  trend: AnalyticsKpi['trend'],
  inverted?: boolean,
): string => (inverted ? TREND_CLASS_INVERTED[trend] : TREND_CLASS[trend]);
