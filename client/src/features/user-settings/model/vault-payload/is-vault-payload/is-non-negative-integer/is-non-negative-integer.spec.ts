import { describe, expect, it } from 'vitest';

import { isNonNegativeInteger } from '#features/user-settings/model/vault-payload/is-vault-payload/is-non-negative-integer';

describe('isNonNegativeInteger', () => {
  it.each([0, 1, 25])('accepts the non-negative integer %d', (value) => {
    expect(isNonNegativeInteger(value)).toBe(true);
  });

  it.each([-1, 1.5, Number.POSITIVE_INFINITY])(
    'rejects the non-integer or negative value %s',
    (value) => {
      expect(isNonNegativeInteger(value)).toBe(false);
    },
  );
});
