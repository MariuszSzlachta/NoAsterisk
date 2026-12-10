import type { NivoLineChartSeries } from '#shared/adapters/charts/adapters/nivo/build-gradient-area-paths/types';

export interface LastPointLayerProps {
  readonly series: readonly NivoLineChartSeries[];
  readonly xScale: (value: string) => number;
  readonly yScale: (value: number) => number;
}
