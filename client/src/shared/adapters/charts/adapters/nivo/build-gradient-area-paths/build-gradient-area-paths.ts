import type {
  GradientAreaPath,
  NivoLineChartSeries,
} from '#shared/adapters/charts/adapters/nivo/build-gradient-area-paths/types';

export const buildGradientAreaPaths = (
  series: readonly NivoLineChartSeries[],
  xScale: (value: string) => number,
  yScale: (value: number) => number,
  innerHeight: number,
): readonly GradientAreaPath[] =>
  series.flatMap((item, index) => {
    const points = item.data
      .filter((datum) => datum.data.x !== null && datum.data.y !== null)
      .map((datum) => ({
        x: xScale(String(datum.data.x)),
        y: yScale(Number(datum.data.y)),
      }));

    if (points.length === 0) {
      return [];
    }

    const first = points[0];
    const last = points[points.length - 1];
    if (first === undefined || last === undefined) {
      return [];
    }

    const linePath = points
      .map(
        (point, pointIndex) =>
          `${pointIndex === 0 ? 'M' : 'L'}${String(point.x)},${String(point.y)}`,
      )
      .join(' ');

    return [
      {
        id: item.id,
        gradientId: `areaGradient${String(index)}`,
        color: item.color,
        path: `${linePath} L${String(last.x)},${String(innerHeight)} L${String(first.x)},${String(innerHeight)} Z`,
      },
    ];
  });
