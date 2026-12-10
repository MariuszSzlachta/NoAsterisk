import { buildRecoveryAuthority } from '@vault-protocol/testing/build-recovery-authority';

describe('buildRecoveryAuthority', () => {
  it('derives authority scope from the registration and applies authority overrides', () => {
    expect(buildRecoveryAuthority()).toMatchObject({
      protocolVersion: '2',
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      userId: '00000000-0000-4000-8000-000000000002',
      workspaceId: '00000000-0000-4000-8000-000000000003',
      vaultId: '00000000-0000-4000-8000-000000000004',
      deviceStatus: 'active',
      isDeviceRevoked: false,
    });
    expect(
      buildRecoveryAuthority({ isDeviceRevoked: true }).isDeviceRevoked,
    ).toBe(true);
  });
});
