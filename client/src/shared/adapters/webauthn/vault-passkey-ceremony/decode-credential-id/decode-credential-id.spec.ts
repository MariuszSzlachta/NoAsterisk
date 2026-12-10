import { describe, expect, it } from 'vitest';

import { decodeCredentialId } from '#shared/adapters/webauthn/vault-passkey-ceremony/decode-credential-id';

describe('decodeCredentialId', () => {
  it('decodes base64url credential identifiers into bytes', () => {
    expect(Array.from(decodeCredentialId('AQID'))).toEqual([1, 2, 3]);
    expect(Array.from(decodeCredentialId('-w'))).toEqual([251]);
  });
});
