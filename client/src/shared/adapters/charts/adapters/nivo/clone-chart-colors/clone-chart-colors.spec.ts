import { describe, expect, it } from 'vitest';

import { cloneChartColors } from '#shared/adapters/charts/adapters/nivo/clone-chart-colors';

describe('cloneChartColors', () => {
  it('copies configured colors without sharing the input array', () => {
    const colors = ['#112233', '#445566'];

    const result = cloneChartColors(colors);

    expect(result).toEqual(colors);
    expect(result).not.toBe(colors);
  });

  it('preserves the absence of configured colors', () => {
    expect(cloneChartColors(undefined)).toBeUndefined();
  });
});
