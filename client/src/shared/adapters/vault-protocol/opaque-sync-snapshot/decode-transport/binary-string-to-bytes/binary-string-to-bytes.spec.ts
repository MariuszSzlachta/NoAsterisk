import { describe, expect, it } from 'vitest';

import { binaryStringToBytes } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/decode-transport/binary-string-to-bytes';

describe('binaryStringToBytes', () => {
  it('maps each binary character to its byte value', () => {
    expect([...binaryStringToBytes(String.fromCharCode(0, 128, 255))]).toEqual([
      0, 128, 255,
    ]);
  });
});
