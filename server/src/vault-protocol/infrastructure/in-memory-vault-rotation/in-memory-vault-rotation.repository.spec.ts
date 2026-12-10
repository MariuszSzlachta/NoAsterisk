import { ConflictException, NotFoundException } from '@nestjs/common';
import { InMemoryVaultRotationRepository } from '@vault-protocol/infrastructure/in-memory-vault-rotation';
import type { RotateVaultRequest } from '@vault-protocol/domain/ports/vault-rotation';

describe('InMemoryVaultRotationRepository', () => {
  it('rotates a vault and returns the same result for a matching retry', async () => {
    const repository = new InMemoryVaultRotationRepository();
    repository.seed({
      userId: 'user-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      envelope: 'old-envelope',
      purpose: 'device-wrap',
      devices: 3,
    });
    const request = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      deviceId: 'device-1',
      currentKeyId: 'key-1',
      nextKeyId: 'key-2',
      envelopePurpose: 'device-wrap',
      envelope: 'new-envelope',
      protocolVersion: '2',
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      idempotencyKey: 'rotation-1',
    } satisfies RotateVaultRequest;

    await expect(repository.rotate(request)).resolves.toEqual({
      status: 'rotated',
      keyId: 'key-2',
      revokedDeviceCount: 2,
    });
    await expect(repository.rotate(request)).resolves.toEqual({
      status: 'rotated',
      keyId: 'key-2',
      revokedDeviceCount: 2,
    });
  });

  it('rejects an idempotency key reused with a different request', async () => {
    const repository = new InMemoryVaultRotationRepository();
    repository.seed({
      userId: 'user-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      envelope: 'old-envelope',
      purpose: 'device-wrap',
      devices: 1,
    });
    const request = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      deviceId: 'device-1',
      currentKeyId: 'key-1',
      nextKeyId: 'key-2',
      envelopePurpose: 'device-wrap',
      envelope: 'new-envelope',
      protocolVersion: '2',
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      idempotencyKey: 'rotation-1',
    } satisfies RotateVaultRequest;
    await repository.rotate(request);

    await expect(
      repository.rotate({ ...request, envelope: 'substituted-envelope' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('reports missing vaults, mismatched device scope and stale keys', async () => {
    const repository = new InMemoryVaultRotationRepository();
    const request = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      deviceId: 'device-1',
      currentKeyId: 'key-1',
      nextKeyId: 'key-2',
      envelopePurpose: 'device-wrap',
      envelope: 'new-envelope',
      protocolVersion: '2',
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      idempotencyKey: 'rotation-1',
    } satisfies RotateVaultRequest;

    await expect(repository.rotate(request)).rejects.toBeInstanceOf(
      NotFoundException,
    );

    repository.seed({
      userId: 'user-2',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      envelope: 'old-envelope',
      purpose: 'device-wrap',
      devices: 1,
    });
    await expect(repository.rotate(request)).rejects.toThrow(
      'Vault device not found',
    );

    repository.seed({
      userId: 'user-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      keyId: 'different-key',
      deviceId: 'device-1',
      envelope: 'old-envelope',
      purpose: 'device-wrap',
      devices: 1,
    });
    await expect(repository.rotate(request)).rejects.toThrow(
      'Vault key has changed',
    );
  });
});
