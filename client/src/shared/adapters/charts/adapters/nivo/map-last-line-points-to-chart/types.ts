import type { NivoLineChartSeries } from '#shared/adapters/charts/adapters/nivo/build-gradient-area-paths/types';

export interface LastLineChartPoint {
  readonly id: string | number;
  readonly x: number;
  readonly y: number;
  readonly color: string;
}

export type LastLinePointSeries = NivoLineChartSeries;
