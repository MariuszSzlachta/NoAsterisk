import { describe, expect, it } from 'vitest';

import { mapLastLinePointsToChart } from '#shared/adapters/charts/adapters/nivo/map-last-line-points-to-chart';
import type { LastLinePointSeries } from '#shared/adapters/charts/adapters/nivo/map-last-line-points-to-chart/types';

describe('mapLastLinePointsToChart', () => {
  it('maps each series last valid point to its scaled chart coordinate', () => {
    const series: readonly LastLinePointSeries[] = [
      {
        id: 'income',
        color: '#34d399',
        data: [{ data: { x: 'Jan', y: 20 } }, { data: { x: 'Feb', y: 25 } }],
      },
    ];

    expect(
      mapLastLinePointsToChart(
        series,
        () => 12,
        (value) => value * 2,
      ),
    ).toEqual([{ id: 'income', x: 12, y: 50, color: '#34d399' }]);
  });

  it('skips series without a valid last point', () => {
    const series: readonly LastLinePointSeries[] = [
      { id: 'empty', color: '#34d399', data: [] },
      {
        id: 'missing',
        color: '#94a3b8',
        data: [{ data: { x: 'Jan', y: null } }],
      },
    ];

    expect(
      mapLastLinePointsToChart(
        series,
        () => 0,
        () => 0,
      ),
    ).toEqual([]);
  });
});
