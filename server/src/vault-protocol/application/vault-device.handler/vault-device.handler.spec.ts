import { StepUpRequiredException } from '@shared/auth/step-up-required.exception';
import { VaultDeviceHandler } from '@vault-protocol/application/vault-device.handler';
import { InMemoryVaultDeviceRepository } from '@vault-protocol/infrastructure/in-memory-vault-device';

describe('VaultDeviceHandler', () => {
  it('lists only repository-owned device summaries', async () => {
    const repository = new InMemoryVaultDeviceRepository();
    repository.seed({
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      status: 'active',
      createdAt: '2026-09-12T00:00:00.000Z',
      lastSeenAt: '2026-09-12T00:00:00.000Z',
    });
    await expect(
      new VaultDeviceHandler(repository).list({
        userId: 'user-1',
        workspaceId: 'workspace-1',
        role: 'Member',
        authTime: Date.now(),
        amr: 'password',
      }),
    ).resolves.toHaveLength(1);
  });

  it('requires fresh auth before revocation and marks the device revoked', async () => {
    const repository = new InMemoryVaultDeviceRepository();
    repository.seed({
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      status: 'active',
      createdAt: '2026-09-12T00:00:00.000Z',
      lastSeenAt: '2026-09-12T00:00:00.000Z',
    });
    const handler = new VaultDeviceHandler(repository);
    await expect(
      handler.revoke(
        {
          userId: 'user-1',
          workspaceId: 'workspace-1',
          role: 'Member',
          authTime: Date.now() - 301_000,
          amr: 'password',
        },
        'device-1',
      ),
    ).rejects.toBeInstanceOf(StepUpRequiredException);
    await handler.revoke(
      {
        userId: 'user-1',
        workspaceId: 'workspace-1',
        role: 'Member',
        authTime: Date.now(),
        amr: 'password',
      },
      'device-1',
    );
    await expect(
      handler.list({
        userId: 'user-1',
        workspaceId: 'workspace-1',
        role: 'Member',
        authTime: Date.now(),
        amr: 'password',
      }),
    ).resolves.toMatchObject([{ deviceId: 'device-1', status: 'revoked' }]);
  });
});
