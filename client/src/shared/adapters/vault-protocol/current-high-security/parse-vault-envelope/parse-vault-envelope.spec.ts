import { describe, expect, it } from 'vitest';

import { parseVaultEnvelope } from '#shared/adapters/vault-protocol/current-high-security/parse-vault-envelope';

describe('parseVaultEnvelope', () => {
  it('returns a parsed JSON object envelope', () => {
    expect(parseVaultEnvelope('{"header":{},"ciphertext":"opaque"}')).toEqual({
      header: {},
      ciphertext: 'opaque',
    });
  });

  it('rejects JSON values that are not object envelopes', () => {
    expect(() => parseVaultEnvelope('[]')).toThrow('Invalid vault envelope');
  });
});
