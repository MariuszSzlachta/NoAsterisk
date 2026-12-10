import type { NivoPieDataPoint } from '#shared/adapters/charts/adapters/nivo/map-chart-data-to-nivo-pie/types';
import type { ChartDataPoint } from '#shared/adapters/charts/ports/chart-port';

export const mapChartDataToNivoPie = (
  data: readonly ChartDataPoint[],
): readonly NivoPieDataPoint[] =>
  data.map((point) => ({
    id: point.label,
    label: point.label,
    value: point.value,
  }));
