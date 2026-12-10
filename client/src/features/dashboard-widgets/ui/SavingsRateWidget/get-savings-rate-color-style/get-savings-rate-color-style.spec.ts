import { describe, expect, it } from 'vitest';

import { getSavingsRateColorStyle } from '#features/dashboard-widgets/ui/SavingsRateWidget/get-savings-rate-color-style';

describe('getSavingsRateColorStyle', () => {
  it('keeps the computed rate color for the percentage label', () => {
    expect(getSavingsRateColorStyle('var(--income)')).toEqual({
      color: 'var(--income)',
    });
  });
});
