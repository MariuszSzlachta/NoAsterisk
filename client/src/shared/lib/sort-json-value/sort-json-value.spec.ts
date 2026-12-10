import { describe, expect, it } from 'vitest';

import { sortJsonValue } from '#shared/lib/sort-json-value';

describe('sortJsonValue', () => {
  it('sorts object keys recursively while preserving array order', () => {
    expect(
      sortJsonValue({
        z: [{ b: 2, a: 1 }],
        a: true,
      }),
    ).toEqual({
      a: true,
      z: [{ a: 1, b: 2 }],
    });
  });
});
