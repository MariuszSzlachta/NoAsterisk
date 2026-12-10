import { buildRecoveryRegistrationCommand } from '@vault-protocol/testing/build-recovery-registration-command';

describe('buildRecoveryRegistrationCommand', () => {
  it('copies registration identifiers and applies command overrides', () => {
    const command = buildRecoveryRegistrationCommand();

    expect(command).toMatchObject({
      user: { userId: '00000000-0000-4000-8000-000000000002' },
      vaultId: '00000000-0000-4000-8000-000000000004',
      keyId: 'test-key',
      deviceId: 'test-device',
      challenge: 'A'.repeat(43),
      deviceSignature: 'a'.repeat(128),
      recoverySignature: 'b'.repeat(128),
    });
    expect(
      buildRecoveryRegistrationCommand({ deviceId: 'override-device' })
        .deviceId,
    ).toBe('override-device');
  });
});
