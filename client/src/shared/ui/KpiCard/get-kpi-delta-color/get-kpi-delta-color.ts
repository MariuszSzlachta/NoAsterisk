import type { KpiCardTrend, KpiDeltaColor } from '#shared/ui/KpiCard/types';

export const getKpiDeltaColor = (
  trend: KpiCardTrend,
  invertColor: boolean | undefined,
): KpiDeltaColor => {
  if (trend === 'neutral') {
    return 'neutral';
  }

  if (trend === 'up') {
    return invertColor ? 'expense' : 'income';
  }

  return invertColor ? 'income' : 'expense';
};
