import { describe, expect, it } from 'vitest';

import { toBase64 } from '#shared/adapters/vault-protocol/vault-protocol-utils/to-base64';

describe('toBase64', () => {
  it('encodes bytes as standard base64', () => {
    expect(toBase64(new Uint8Array([1, 2, 3]))).toBe('AQID');
  });
});
