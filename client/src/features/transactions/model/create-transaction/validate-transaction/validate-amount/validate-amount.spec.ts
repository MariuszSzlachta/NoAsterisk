import { describe, expect, it } from 'vitest';

import { validateAmount } from '#features/transactions/model/create-transaction/validate-transaction/validate-amount';

describe('validateAmount', () => {
  it('accepts positive dot-decimal amounts within the bounds', () => {
    expect(validateAmount('10.5')).toBeUndefined();
    expect(validateAmount('99999999.99')).toBeUndefined();
  });

  it('rejects invalid, excessive, or over-precise amounts', () => {
    expect(validateAmount('')).toBe('Kwota jest wymagana');
    expect(validateAmount('0')).toBe('Kwota musi być liczbą większą od 0');
    expect(validateAmount('10.123')).toBe('Maksymalnie 2 miejsca po przecinku');
    expect(validateAmount('100000000')).toBe('Kwota jest zbyt duża');
  });
});
