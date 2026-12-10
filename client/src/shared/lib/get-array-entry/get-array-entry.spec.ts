import { describe, expect, it } from 'vitest';

import { getArrayEntry } from '#shared/lib/get-array-entry';

describe('getArrayEntry', () => {
  it('returns the requested array value', () => {
    expect(getArrayEntry(['first', 'second'], 1)).toBe('second');
  });

  it('throws when the requested index is outside the array', () => {
    expect(() => getArrayEntry(['only'], 2)).toThrow(
      'Array index 2 is out of bounds',
    );
  });
});
