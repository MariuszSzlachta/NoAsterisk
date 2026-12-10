import { useMemo } from 'react';

import type { LegendItem } from '#features/dashboard-widgets/ui/CategoryDonutWidget/useCategoryLegend/types';
import type { ChartDataPoint } from '#shared/adapters/charts';

export const useCategoryLegend = (
  data: readonly ChartDataPoint[],
  colors: readonly string[],
): readonly LegendItem[] => {
  return useMemo(() => {
    const total = data.reduce((sum, d) => sum + d.value, 0);
    if (total === 0) {
      return [];
    }

    return data.map((item, i) => {
      const isGrouped = item.label.startsWith('Inne (');
      return {
        label: item.label,
        percent: Math.round((item.value / total) * 100),
        color: isGrouped
          ? 'var(--fg-subtle)'
          : (colors[i % colors.length] ?? 'var(--fg-subtle)'),
        isGrouped,
      };
    });
  }, [data, colors]);
};
