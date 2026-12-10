import { describe, expect, it } from 'vitest';

import { validateWrapEnvelope } from '#shared/adapters/vault-protocol/vault-protocol-utils/validate-wrap-envelope';

describe('validateWrapEnvelope', () => {
  it('accepts a valid wrapped key envelope', () => {
    expect(
      validateWrapEnvelope({
        header: {
          formatVersion: 1,
          cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
          purpose: 'device-wrap',
          accountId: 'a',
          workspaceId: 'w',
          vaultId: 'v',
          keyId: 'k',
          deviceId: 'd',
          credentialId: 'c',
          nonce: 'AAAAAAAAAAAAAAAA',
        },
        ciphertext: 'AQID',
      }),
    ).toBe(true);
  });
});
