import { describe, expect, it } from 'vitest';

import { hasMonetaryTail } from '#features/csv-import/model/parsing/strategies/resolve-strategy/has-monetary-tail';

describe('hasMonetaryTail', () => {
  it('does detect a monetary field in the last header after normalization', () => {
    expect(hasMonetaryTail(['date', 'Łączna kwota'])).toBe(true);
  });

  it('does inspect only the last header', () => {
    expect(hasMonetaryTail(['balance', 'description'])).toBe(false);
  });
});
