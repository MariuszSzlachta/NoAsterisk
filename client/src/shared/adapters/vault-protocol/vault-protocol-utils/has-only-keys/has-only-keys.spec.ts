import { describe, expect, it } from 'vitest';

import { hasOnlyKeys } from '#shared/adapters/vault-protocol/vault-protocol-utils/has-only-keys';

describe('hasOnlyKeys', () => {
  it('requires an exact set of own keys', () => {
    expect(hasOnlyKeys({ a: 1, b: 2 }, ['a', 'b'])).toBe(true);
    expect(hasOnlyKeys({ a: 1, c: 2 }, ['a', 'b'])).toBe(false);
  });
});
