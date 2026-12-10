import { describe, expect, it } from 'vitest';

import { getKpiDeltaColor } from '#shared/ui/KpiCard/get-kpi-delta-color';
import type { KpiCardTrend, KpiDeltaColor } from '#shared/ui/KpiCard/types';

const COLOR_CASES: readonly [
  KpiCardTrend,
  boolean | undefined,
  KpiDeltaColor,
][] = [
  ['up', undefined, 'income'],
  ['down', undefined, 'expense'],
  ['neutral', undefined, 'neutral'],
  ['up', true, 'expense'],
  ['down', true, 'income'],
  ['neutral', true, 'neutral'],
];

describe('getKpiDeltaColor', () => {
  it.each(COLOR_CASES)(
    'maps %s trends to %s color with invert=%s',
    (trend, invertColor, expectedColor) => {
      expect(getKpiDeltaColor(trend, invertColor)).toBe(expectedColor);
    },
  );
});
