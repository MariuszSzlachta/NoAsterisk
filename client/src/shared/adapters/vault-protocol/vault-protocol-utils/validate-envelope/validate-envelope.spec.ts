import { describe, expect, it } from 'vitest';

import { validateEnvelope } from '#shared/adapters/vault-protocol/vault-protocol-utils/validate-envelope';

describe('validateEnvelope', () => {
  it('accepts a record envelope with a valid header and bounded ciphertext', () => {
    expect(
      validateEnvelope({
        header: {
          formatVersion: 2,
          cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
          accountId: 'a',
          workspaceId: 'w',
          vaultId: 'v',
          keyId: 'k',
          collection: 'records',
          recordId: 'r',
          nonce: 'AAAAAAAAAAAAAAAA',
        },
        ciphertext: 'AQID',
      }),
    ).toBe(true);
  });
});
