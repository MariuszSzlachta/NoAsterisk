export interface ChartDataPoint {
  readonly label: string;
  readonly value: number;
}

export interface ChartSeriesDataPoint {
  readonly x: string | number;
  readonly y: number;
}

export interface ChartSeries {
  readonly id: string;
  readonly data: readonly ChartSeriesDataPoint[];
}

interface ChartBaseProps {
  readonly height?: number;
  readonly colors?: readonly string[];
  readonly showLegend?: boolean;
  readonly showGrid?: boolean;
  readonly axisBottom?: {
    readonly label: string;
    readonly tickValues?: ReadonlyArray<string | number>;
    readonly mobileTickValues?: ReadonlyArray<string | number>;
  };
  readonly axisLeft?: {
    readonly label: string;
    readonly tickValues?: number | readonly number[];
  };
}

export interface LineChartProps extends ChartBaseProps {
  readonly data: readonly ChartSeries[];
  readonly compactOnMobile?: boolean;
  readonly hideLegendOnMobile?: boolean;
  readonly xAxisLastTickOffset?: number;
  readonly mobileXAxisLastTickOffset?: number;
}

export interface BarChartProps extends ChartBaseProps {
  readonly data: readonly ChartDataPoint[];
}

export interface PieChartProps extends Omit<
  ChartBaseProps,
  'showGrid' | 'axisBottom' | 'axisLeft'
> {
  readonly data: readonly ChartDataPoint[];
}
