import { describe, expect, it } from 'vitest';

import { sortedValue } from '#shared/adapters/vault-protocol/vault-protocol-utils/sorted-value';

describe('sortedValue', () => {
  it('sorts nested object keys without changing array order', () => {
    expect(
      JSON.stringify(sortedValue({ z: 1, a: { y: 2, x: 3 }, list: [2, 1] })),
    ).toBe('{"a":{"x":3,"y":2},"list":[2,1],"z":1}');
  });
});
