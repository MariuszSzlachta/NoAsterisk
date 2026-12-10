import { describe, expect, it } from 'vitest';

import { assertPublicKeyCredential } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/assert-public-key-credential';

describe('assertPublicKeyCredential', () => {
  it('rejects a missing credential before attempting serialization', () => {
    expect(() => assertPublicKeyCredential(null)).toThrow(
      'Invalid WebAuthn credential',
    );
  });
});
