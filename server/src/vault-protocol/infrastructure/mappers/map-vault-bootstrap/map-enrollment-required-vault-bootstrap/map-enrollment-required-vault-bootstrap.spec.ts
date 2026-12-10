import { mapEnrollmentRequiredVaultBootstrap } from '@vault-protocol/infrastructure/mappers/map-vault-bootstrap/map-enrollment-required-vault-bootstrap';

describe('mapEnrollmentRequiredVaultBootstrap', () => {
  it('maps enrollment-required state with public recovery metadata', () => {
    expect(
      mapEnrollmentRequiredVaultBootstrap({
        deviceId: 'device-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        recoveryPublicKey: 'public-recovery-key',
      }),
    ).toEqual({
      status: 'enrollment-required',
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      recoveryPublicKey: 'public-recovery-key',
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    });
  });
});
