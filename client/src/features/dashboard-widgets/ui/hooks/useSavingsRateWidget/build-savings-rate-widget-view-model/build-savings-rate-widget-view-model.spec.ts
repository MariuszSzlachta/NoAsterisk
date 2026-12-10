import { describe, expect, it } from 'vitest';

import { buildSavingsRateWidgetViewModel } from '#features/dashboard-widgets/ui/hooks/useSavingsRateWidget/build-savings-rate-widget-view-model';

describe('buildSavingsRateWidgetViewModel', () => {
  it('prepares the displayed savings values, rate color, and ring offset', () => {
    expect(
      buildSavingsRateWidgetViewModel({
        rate: 25,
        savedAmount: '1 000,00 zł',
        income: '4 000,00 zł',
      }),
    ).toEqual({
      rate: 25,
      savedAmount: '1 000,00 zł',
      income: '4 000,00 zł',
      color: 'var(--income)',
      strokeOffset: 2 * Math.PI * 74 * 0.75,
    });
  });
});
