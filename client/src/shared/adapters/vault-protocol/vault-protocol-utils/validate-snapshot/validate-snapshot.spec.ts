import { describe, expect, it } from 'vitest';

import { validateSnapshot } from '#shared/adapters/vault-protocol/vault-protocol-utils/validate-snapshot';

describe('validateSnapshot', () => {
  it('accepts a snapshot with valid header, nonce, ciphertext and signature', () => {
    expect(
      validateSnapshot({
        header: {
          formatVersion: 2,
          cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
          accountId: 'a',
          workspaceId: 'w',
          vaultId: 'v',
          keyId: 'k',
          revision: 1,
          previousEnvelopeHash: '',
          createdByDeviceId: 'd',
          createdAt: 'now',
          nonce: 'AAAAAAAAAAAAAAAA',
        },
        ciphertext: 'AQID',
        signature: 'AQ==',
      }),
    ).toBe(true);
  });
});
