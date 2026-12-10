import { describe, expect, it } from 'vitest';

import { decodePasskeyChallenge } from '#features/auth/api/passkey-login/decode-passkey-challenge';

describe('decodePasskeyChallenge', () => {
  it('decodes base64url challenge bytes', () => {
    const bytes = new Uint8Array(decodePasskeyChallenge('AQID'));

    expect(Array.from(bytes)).toEqual([1, 2, 3]);
  });

  it('rejects characters outside the base64url alphabet', () => {
    expect(() => decodePasskeyChallenge('AA!')).toThrow(
      'Invalid passkey challenge',
    );
  });

  it('rejects challenge strings longer than the accepted bound', () => {
    expect(() => decodePasskeyChallenge('A'.repeat(16_385))).toThrow(
      'Invalid passkey challenge',
    );
  });

  it('rejects malformed base64url data', () => {
    expect(() => decodePasskeyChallenge('a')).toThrow(
      'Invalid passkey challenge',
    );
  });
});
