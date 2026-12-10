import { describe, expect, it } from 'vitest';

import { hasFiniteNumber } from '#shared/lib/record-guards/has-finite-number';

describe('hasFiniteNumber', () => {
  it('accepts finite numeric properties only', () => {
    expect(hasFiniteNumber({ amount: 0 }, 'amount')).toBe(true);
    expect(hasFiniteNumber({ amount: Number.NaN }, 'amount')).toBe(false);
    expect(
      hasFiniteNumber({ amount: Number.POSITIVE_INFINITY }, 'amount'),
    ).toBe(false);
    expect(hasFiniteNumber({ amount: '1' }, 'amount')).toBe(false);
  });
});
