import type { LineChartProps } from '#shared/adapters/charts';

export const TREND_CHART_OPTIONS: {
  readonly colors: ReadonlyArray<string>;
  readonly axisBottom: NonNullable<LineChartProps['axisBottom']>;
} = {
  colors: ['var(--income)', 'var(--expense)'],
  axisBottom: { label: '' },
};
