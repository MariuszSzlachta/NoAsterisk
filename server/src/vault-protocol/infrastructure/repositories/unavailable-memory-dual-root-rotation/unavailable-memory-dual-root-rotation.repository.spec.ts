import { UnavailableMemoryDualRootRotationRepository } from '@vault-protocol/infrastructure/repositories/unavailable-memory-dual-root-rotation';

describe('UnavailableMemoryDualRootRotationRepository', () => {
  it('fails closed when preparing a rotation', async () => {
    const repository = new UnavailableMemoryDualRootRotationRepository();

    await expect(
      repository.prepare({
        userId: 'user',
        workspaceId: 'workspace',
        vaultId: 'vault',
        deviceId: 'device',
        currentKeyId: 'current-key',
        nextKeyId: 'next-key',
        nextRecoveryPublicKey: 'b'.repeat(64),
        signingPublicKey: '{"kty":"EC"}',
        envelopePurpose: 'device-wrap',
        envelope: 'opaque-envelope',
      }),
    ).rejects.toThrow('Dual-root vault rotation is unavailable');
  });
});
