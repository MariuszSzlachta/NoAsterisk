import { describe, expect, it } from 'vitest';

import { canonicalize } from '#shared/adapters/vault-protocol/vault-protocol-utils/canonicalize';

describe('canonicalize', () => {
  it('sorts nested object keys while preserving array order', () => {
    expect(
      canonicalize({ z: 1, a: { y: 2, x: 3 }, items: [{ b: 1, a: 2 }] }),
    ).toBe('{"a":{"x":3,"y":2},"items":[{"a":2,"b":1}],"z":1}');
  });
});
