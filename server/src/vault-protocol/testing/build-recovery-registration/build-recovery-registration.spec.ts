import { buildRecoveryRegistration } from '@vault-protocol/testing/build-recovery-registration';

describe('buildRecoveryRegistration', () => {
  it('provides stable synthetic identifiers and supports snapshot overrides', () => {
    expect(buildRecoveryRegistration()).toMatchObject({
      id: '00000000-0000-4000-8000-000000000001',
      userId: '00000000-0000-4000-8000-000000000002',
      workspaceId: '00000000-0000-4000-8000-000000000003',
      vaultId: '00000000-0000-4000-8000-000000000004',
      keyId: 'test-key',
      deviceId: 'test-device',
    });
    expect(
      buildRecoveryRegistration({ deviceId: 'override-device' }).deviceId,
    ).toBe('override-device');
  });
});
