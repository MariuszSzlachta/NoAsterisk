import { describe, expect, it } from 'vitest';

import { getValueTone } from '#features/analytics/model/kpi-computation/get-value-tone';
import type { AnalyticsKpiValueTone } from '#features/analytics/model/types';

const valueTones: ReadonlyArray<readonly [number, AnalyticsKpiValueTone]> = [
  [10, 'income'],
  [-10, 'expense'],
  [0, 'neutral'],
];

describe('getValueTone', () => {
  it('uses the income tone for income metrics regardless of value', () => {
    expect(getValueTone('income', -10)).toBe('income');
    expect(getValueTone('income', 0)).toBe('income');
  });

  it('uses the expense tone for expense metrics regardless of value', () => {
    expect(getValueTone('expenses', 10)).toBe('expense');
    expect(getValueTone('expenses', 0)).toBe('expense');
  });

  it.each(valueTones)(
    'uses the %s value tone for balance metrics',
    (value, tone) => {
      expect(getValueTone('balance', value)).toBe(tone);
    },
  );

  it.each(valueTones)(
    'uses the %s value tone for savings metrics',
    (value, tone) => {
      expect(getValueTone('savings', value)).toBe(tone);
    },
  );
});
