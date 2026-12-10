import { buildDualRootRotationRepositoryDouble } from '@vault-protocol/testing/buildDualRootRotationRepositoryDouble';
import { buildVaultRotationTranscript } from '@vault-protocol/testing/buildVaultRotationTranscript';

describe('buildDualRootRotationRepositoryDouble', () => {
  it('returns a rotation transcript and resolves finalization', async (): Promise<void> => {
    const repository = buildDualRootRotationRepositoryDouble();

    await expect(
      repository.prepare(
        {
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
        },
        61_000,
      ),
    ).resolves.toMatchObject({
      snapshot: { currentKeyId: 'current-key', nextKeyId: 'next-key' },
    });
    await expect(
      repository.finalize(
        buildVaultRotationTranscript(),
        {
          deviceSignature: 'device-signature',
          recoverySignature: 'recovery-signature',
        },
        61_000,
      ),
    ).resolves.toBeUndefined();
  });
});
