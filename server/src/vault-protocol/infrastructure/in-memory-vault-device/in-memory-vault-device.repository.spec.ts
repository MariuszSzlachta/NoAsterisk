import { InMemoryVaultDeviceRepository } from '@vault-protocol/infrastructure/in-memory-vault-device';

describe('InMemoryVaultDeviceRepository', () => {
  it('lists seeded devices and marks a known device revoked', async () => {
    const repository = new InMemoryVaultDeviceRepository();
    repository.seed({
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      status: 'active',
      createdAt: '2026-09-12T00:00:00.000Z',
      lastSeenAt: '2026-09-12T00:00:00.000Z',
    });

    await expect(repository.list('user-1', 'workspace-1')).resolves.toEqual([
      {
        deviceId: 'device-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        status: 'active',
        createdAt: '2026-09-12T00:00:00.000Z',
        lastSeenAt: '2026-09-12T00:00:00.000Z',
      },
    ]);

    await repository.revoke('user-1', 'workspace-1', 'device-1');

    const revokedDevices = await repository.list('user-1', 'workspace-1');
    expect(revokedDevices).toMatchObject([
      { deviceId: 'device-1', status: 'revoked' },
    ]);
    expect(typeof revokedDevices[0]?.revokedAt).toBe('string');
  });

  it('keeps the list empty when revoking an unknown device', async () => {
    const repository = new InMemoryVaultDeviceRepository();

    await expect(
      repository.revoke('user-1', 'workspace-1', 'missing-device'),
    ).resolves.toBeUndefined();
    await expect(repository.list('user-1', 'workspace-1')).resolves.toEqual([]);
  });
});
