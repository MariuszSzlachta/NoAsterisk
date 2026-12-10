import { describe, expect, it } from 'vitest';

import { isRegistrationOptions } from '#shared/api/vault-protocol/webauthn-credentials/is-registration-options';

describe('isRegistrationOptions', () => {
  const validOptions = {
    challenge: 'Y2hhbGxlbmdl',
    rp: { name: 'NoAsterisk', id: 'localhost' },
    user: { id: 'dXNlcg', name: 'user@example.com', displayName: 'User' },
    pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
  };

  it('accepts a complete allowlisted passkey registration options response', () => {
    expect(isRegistrationOptions(validOptions)).toBe(true);
  });

  it.each([
    undefined,
    { ...validOptions, unexpected: true },
    { ...validOptions, timeout: 0 },
    { ...validOptions, pubKeyCredParams: [] },
    {
      ...validOptions,
      excludeCredentials: [{ id: 'credential', transports: ['serial'] }],
    },
    { ...validOptions, authenticatorSelection: { unknown: true } },
  ])(
    'rejects invalid or non-allowlisted registration options %#',
    (options) => {
      expect(isRegistrationOptions(options)).toBe(false);
    },
  );
});
