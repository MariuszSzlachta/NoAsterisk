import { describe, expect, it } from 'vitest';

import { vaultBootstrapContract } from '#shared/api/vault-protocol/get-vault-bootstrap/constants/vault-bootstrap-contract';

describe('vaultBootstrapContract', () => {
  it('defines the bootstrap endpoint and protocol size limits', () => {
    expect(vaultBootstrapContract.path).toBe('/users/me/vault/bootstrap');
    expect(vaultBootstrapContract.maxIdentifierLength).toBe(128);
    expect(vaultBootstrapContract.maxEnvelopeLength).toBe(20_000);
    expect(vaultBootstrapContract.recoveryPublicKeyLength).toBe(64);
  });
});
