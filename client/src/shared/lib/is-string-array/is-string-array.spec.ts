import { describe, expect, it } from 'vitest';

import { isStringArray } from '#shared/lib/is-string-array';

describe('isStringArray', () => {
  it('accepts arrays containing only strings', () => {
    expect(isStringArray(['one', 'two'])).toBe(true);
    expect(isStringArray([])).toBe(true);
  });

  it.each([['one', 2], null, 'one', {}])(
    'rejects values that are not string arrays: %s',
    (value) => {
      expect(isStringArray(value)).toBe(false);
    },
  );
});
