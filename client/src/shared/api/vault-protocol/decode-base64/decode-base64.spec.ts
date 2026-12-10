import { describe, expect, it } from 'vitest';

import { decodeBase64OrThrow } from '#shared/api/vault-protocol/decode-base64';

describe('decodeBase64OrThrow', () => {
  it('decodes browser base64 text', () => {
    expect(decodeBase64OrThrow(btoa('challenge'), 'invalid')).toBe('challenge');
  });

  it('maps malformed base64 to the supplied boundary error', () => {
    expect(() =>
      decodeBase64OrThrow('?', 'Invalid WebAuthn challenge'),
    ).toThrow('Invalid WebAuthn challenge');
  });
});
