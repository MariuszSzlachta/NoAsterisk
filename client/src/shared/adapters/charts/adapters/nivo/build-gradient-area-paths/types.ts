export interface NivoLineChartDatum {
  readonly data: {
    readonly x: string | number | Date | null;
    readonly y: number | string | Date | null;
  };
}

export interface NivoLineChartSeries {
  readonly id: string | number;
  readonly color: string;
  readonly data: readonly NivoLineChartDatum[];
}

export interface GradientAreaPath {
  readonly id: string | number;
  readonly gradientId: string;
  readonly color: string;
  readonly path: string;
}
