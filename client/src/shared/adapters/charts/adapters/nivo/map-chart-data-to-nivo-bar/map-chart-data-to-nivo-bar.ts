import type { NivoBarDataPoint } from '#shared/adapters/charts/adapters/nivo/map-chart-data-to-nivo-bar/types';
import type { ChartDataPoint } from '#shared/adapters/charts/ports/chart-port';

export const mapChartDataToNivoBar = (
  data: readonly ChartDataPoint[],
): readonly NivoBarDataPoint[] =>
  data
    .toSorted((left, right) => left.value - right.value)
    .map((point) => ({
      id: point.label,
      label: point.label,
      value: point.value,
    }));
