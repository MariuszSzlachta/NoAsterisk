import { describe, expect, it } from 'vitest';

import { bytesToBinaryString } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/encode-transport/bytes-to-binary-string';

describe('bytesToBinaryString', () => {
  it('maps byte values to matching binary characters', () => {
    const binary = bytesToBinaryString(new Uint8Array([0, 128, 255]));

    expect(
      Array.from({ length: binary.length }, (_, index) =>
        binary.charCodeAt(index),
      ),
    ).toEqual([0, 128, 255]);
  });
});
