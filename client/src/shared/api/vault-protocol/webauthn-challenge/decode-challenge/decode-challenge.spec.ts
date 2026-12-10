import { describe, expect, it } from 'vitest';

import { decodeChallenge } from '#shared/api/vault-protocol/webauthn-challenge/decode-challenge';

describe('decodeChallenge', () => {
  it('decodes a 32-byte base64url challenge', () => {
    const challenge = new Uint8Array(32).fill(7);
    const encoded = btoa(String.fromCharCode(...challenge))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replaceAll('=', '');

    expect(decodeChallenge(encoded)).toEqual(challenge);
  });

  it.each(['invalid', 'AA'])(
    'rejects malformed or wrong-size challenges',
    (value) => {
      expect(() => decodeChallenge(value)).toThrow(
        'Invalid WebAuthn challenge',
      );
    },
  );
});
