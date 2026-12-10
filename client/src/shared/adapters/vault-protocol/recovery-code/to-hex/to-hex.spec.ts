import { describe, expect, it } from 'vitest';

import { toHex } from '#shared/adapters/vault-protocol/recovery-code/to-hex';

describe('toHex', () => {
  it('encodes bytes in lowercase hexadecimal with leading zeroes', () => {
    expect(toHex(new Uint8Array([0, 15, 16, 255]))).toBe('000f10ff');
  });
});
