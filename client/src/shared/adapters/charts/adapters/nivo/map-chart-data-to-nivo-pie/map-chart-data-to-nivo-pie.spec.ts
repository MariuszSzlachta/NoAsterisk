import { describe, expect, it } from 'vitest';

import { mapChartDataToNivoPie } from '#shared/adapters/charts/adapters/nivo/map-chart-data-to-nivo-pie';

describe('mapChartDataToNivoPie', () => {
  it('maps labels to identifiers while preserving input order and values', () => {
    expect(
      mapChartDataToNivoPie([
        { label: 'Rent', value: 900 },
        { label: 'Groceries', value: 80 },
      ]),
    ).toEqual([
      { id: 'Rent', label: 'Rent', value: 900 },
      { id: 'Groceries', label: 'Groceries', value: 80 },
    ]);
  });
});
