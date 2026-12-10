import { describe, expect, it } from 'vitest';

import { isStringMap } from '#shared/lib/record-guards/is-string-map';

describe('isStringMap', () => {
  it('accepts string-valued records including empty records', () => {
    expect(isStringMap({ debit: 'amount', date: 'bookingDate' })).toBe(true);
    expect(isStringMap({})).toBe(true);
  });

  it.each([{ debit: 1 }, ['amount'], null])(
    'rejects values that are not string-valued records',
    (value) => {
      expect(isStringMap(value)).toBe(false);
    },
  );
});
