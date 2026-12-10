import type {
  LastLineChartPoint,
  LastLinePointSeries,
} from '#shared/adapters/charts/adapters/nivo/map-last-line-points-to-chart/types';

export const mapLastLinePointsToChart = (
  series: readonly LastLinePointSeries[],
  xScale: (value: string) => number,
  yScale: (value: number) => number,
): readonly LastLineChartPoint[] =>
  series.flatMap((item) => {
    const last = item.data[item.data.length - 1];
    if (!last || last.data.x === null || last.data.y === null) {
      return [];
    }

    return [
      {
        id: item.id,
        x: xScale(String(last.data.x)),
        y: yScale(Number(last.data.y)),
        color: item.color,
      },
    ];
  });
