import { describe, expect, it } from 'vitest';

import { buildVaultBootstrapMetadata } from '#shared/api/vault-protocol/get-vault-bootstrap/testing/build-vault-bootstrap-metadata';

describe('buildVaultBootstrapMetadata', () => {
  it('builds valid available metadata with stable defaults', () => {
    expect(buildVaultBootstrapMetadata()).toEqual({
      status: 'available',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      securityProfile: 'standard',
      deviceEnvelope: 'opaque-envelope',
    });
  });

  it('allows explicit metadata overrides', () => {
    expect(
      buildVaultBootstrapMetadata({ securityProfile: 'high-security' }),
    ).toMatchObject({ securityProfile: 'high-security' });
  });
});
