import { mapAvailableVaultBootstrap } from '@vault-protocol/infrastructure/mappers/map-vault-bootstrap/map-available-vault-bootstrap';

describe('mapAvailableVaultBootstrap', () => {
  it('requires at least one unlock envelope for an available vault', () => {
    expect(() =>
      mapAvailableVaultBootstrap({
        deviceId: 'device-1',
        keyset: {
          vaultId: 'vault-1',
          keyId: 'key-1',
          recoveryPublicKey: null,
        },
        securityProfile: 'standard',
        envelopes: [],
      }),
    ).toThrow('Vault device envelope is missing');
  });

  it('maps a passkey-only high-security vault', () => {
    expect(
      mapAvailableVaultBootstrap({
        deviceId: 'device-1',
        keyset: {
          vaultId: 'vault-1',
          keyId: 'key-1',
          recoveryPublicKey: 'public-recovery-key',
        },
        securityProfile: 'high-security',
        envelopes: [{ purpose: 'passkey-wrap', envelope: 'opaque-envelope' }],
      }),
    ).toEqual({
      status: 'available',
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      securityProfile: 'high-security',
      recoveryPublicKey: 'public-recovery-key',
      passkeyEnvelope: 'opaque-envelope',
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    });
  });
});
