import { afterEach, describe, expect, it } from 'vitest';

import { currencyFormatterCache } from '#features/transactions/ui/constants/currency-formatter-cache';

const TEST_CURRENCY = 'XTS';

afterEach(() => {
  currencyFormatterCache.delete(TEST_CURRENCY);
});

describe('currencyFormatterCache', () => {
  it('returns the formatter registered for a currency', () => {
    const formatter = new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: TEST_CURRENCY,
      signDisplay: 'always',
    });
    currencyFormatterCache.set(TEST_CURRENCY, formatter);

    expect(currencyFormatterCache.get(TEST_CURRENCY)).toBe(formatter);
  });
});
