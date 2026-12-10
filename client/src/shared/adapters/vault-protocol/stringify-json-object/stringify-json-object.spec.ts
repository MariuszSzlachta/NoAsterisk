import { describe, expect, it } from 'vitest';

import { stringifyJsonObject } from '#shared/adapters/vault-protocol/stringify-json-object';

describe('stringifyJsonObject', () => {
  it('serializes an object as JSON', () => {
    expect(stringifyJsonObject({ vaultId: 'vault-1' })).toBe(
      '{"vaultId":"vault-1"}',
    );
  });

  it('preserves JSON.stringify returning undefined for custom toJSON values', () => {
    expect(stringifyJsonObject({ toJSON: () => undefined })).toBeUndefined();
  });
});
