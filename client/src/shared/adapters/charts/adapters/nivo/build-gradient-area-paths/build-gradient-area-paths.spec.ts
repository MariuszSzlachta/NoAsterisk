import { describe, expect, it } from 'vitest';

import { buildGradientAreaPaths } from '#shared/adapters/charts/adapters/nivo/build-gradient-area-paths';
import type { NivoLineChartSeries } from '#shared/adapters/charts/adapters/nivo/build-gradient-area-paths/types';

describe('buildGradientAreaPaths', () => {
  it('creates a gradient area path from non-null chart points', () => {
    const series: readonly NivoLineChartSeries[] = [
      {
        id: 'income',
        color: '#34d399',
        data: [
          { data: { x: 'Jan', y: 100 } },
          { data: { x: 'Feb', y: null } },
          { data: { x: 'Mar', y: 50 } },
        ],
      },
    ];

    expect(
      buildGradientAreaPaths(
        series,
        (value) => (value === 'Jan' ? 0 : 20),
        (value) => 100 - value,
        100,
      ),
    ).toEqual([
      {
        id: 'income',
        gradientId: 'areaGradient0',
        color: '#34d399',
        path: 'M0,0 L20,50 L20,100 L0,100 Z',
      },
    ]);
  });

  it('omits a series without usable points', () => {
    expect(
      buildGradientAreaPaths(
        [
          {
            id: 'income',
            color: '#34d399',
            data: [{ data: { x: null, y: 50 } }],
          },
        ],
        () => 0,
        () => 0,
        100,
      ),
    ).toEqual([]);
  });
});
