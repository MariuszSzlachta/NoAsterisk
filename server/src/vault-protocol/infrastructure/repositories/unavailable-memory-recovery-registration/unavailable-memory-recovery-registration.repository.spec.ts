import { UnavailableMemoryRecoveryRegistrationRepository } from '@vault-protocol/infrastructure/repositories/unavailable-memory-recovery-registration';

describe('UnavailableMemoryRecoveryRegistrationRepository', () => {
  it('fails closed when preparing a recovery authority registration', async () => {
    const repository = new UnavailableMemoryRecoveryRegistrationRepository();

    await expect(
      repository.prepare({
        userId: 'user',
        workspaceId: 'workspace',
        vaultId: 'vault',
        keyId: 'key',
        deviceId: 'device',
        recoveryPublicKey: 'a'.repeat(64),
      }),
    ).rejects.toThrow('Recovery authority registration is unavailable');
  });
});
