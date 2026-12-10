import { localizeMonthLabel } from '#features/analytics/model/localizeChartSeriesLabels/localize-month-label';
import type { ChartSeries } from '#shared/adapters/charts';

/** Localizes chart x-axis month keys while preserving all other x values. */
export const localizeChartSeriesLabels = (
  series: readonly ChartSeries[],
  translate: (key: string) => string,
): readonly ChartSeries[] =>
  series.map((item) => ({
    ...item,
    data: item.data.map((point) => ({
      ...point,
      x: localizeMonthLabel(point.x, translate),
    })),
  }));
