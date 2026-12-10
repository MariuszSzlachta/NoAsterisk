import { describe, expect, it } from 'vitest';

import { mapChartDataToNivoBar } from '#shared/adapters/charts/adapters/nivo/map-chart-data-to-nivo-bar';

describe('mapChartDataToNivoBar', () => {
  it('sorts by value and maps labels to Nivo bar data', () => {
    const data = [
      { label: 'Groceries', value: 80 },
      { label: 'Rent', value: 900 },
      { label: 'Transit', value: 120 },
    ];

    expect(mapChartDataToNivoBar(data)).toEqual([
      { id: 'Groceries', label: 'Groceries', value: 80 },
      { id: 'Transit', label: 'Transit', value: 120 },
      { id: 'Rent', label: 'Rent', value: 900 },
    ]);
    expect(data[0]?.label).toBe('Groceries');
  });
});
