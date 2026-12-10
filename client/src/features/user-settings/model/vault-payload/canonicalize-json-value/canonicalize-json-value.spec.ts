import { describe, expect, it } from 'vitest';

import { canonicalizeJsonValue } from '#features/user-settings/model/vault-payload/canonicalize-json-value';

describe('canonicalizeJsonValue', () => {
  it('serializes object keys in stable order', () => {
    expect(canonicalizeJsonValue({ z: 2, a: { y: 1, b: 3 } })).toBe(
      '{"a":{"b":3,"y":1},"z":2}',
    );
  });

  it('preserves the error when serialization produces no JSON text', () => {
    expect(() => canonicalizeJsonValue({ toJSON: () => undefined })).toThrow(
      'Vault data cannot be represented as JSON',
    );
  });
});
