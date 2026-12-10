import { describe, expect, it } from 'vitest';

import { decodeWebauthnOption } from '#shared/api/vault-protocol/webauthn-credentials/decode-webauthn-option';

describe('decodeWebauthnOption', () => {
  it('decodes an allowed base64url option', () => {
    expect([...new Uint8Array(decodeWebauthnOption('Y2hhbGxlbmdl'))]).toEqual([
      99, 104, 97, 108, 108, 101, 110, 103, 101,
    ]);
  });

  it.each(['invalid?', 'a'.repeat(16_385)])(
    'rejects malformed or oversized options %#',
    (value) => {
      expect(() => decodeWebauthnOption(value)).toThrow('WebAuthn');
    },
  );
});
