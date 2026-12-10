import { describe, expect, it } from 'vitest';

import { encodeWebauthnBytes } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/encode';

describe('encodeWebauthnBytes', () => {
  it('encodes bytes as unpadded base64url', () => {
    expect(encodeWebauthnBytes(new Uint8Array([251, 255]).buffer)).toBe('-_8');
  });

  it('rejects WebAuthn fields above the size limit', () => {
    expect(encodeWebauthnBytes(new Uint8Array(16_385).buffer)).toThrow(
      'WebAuthn response too large',
    );
  });
});
