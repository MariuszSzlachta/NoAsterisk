import { VaultRotationTranscript } from '@vault-protocol/domain/value-objects/vault-rotation-transcript';
import type { VaultRotationTranscriptSnapshot } from '@vault-protocol/domain/value-objects/vault-rotation-transcript/types';
import type { VaultRotationProofFixtures } from '@vault-protocol/domain/value-objects/vault-rotation-proof/verify/__test-helpers__/create-vault-rotation-proof-fixtures/types';

export const createVaultRotationProofFixtures =
  (): VaultRotationProofFixtures => {
    const snapshot: VaultRotationTranscriptSnapshot = {
      accountId: 'account-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      deviceId: 'device-1',
      currentKeyId: 'key-1',
      nextKeyId: 'key-2',
      challenge: 'a'.repeat(43),
      expiresAt: Date.now() + 60_000,
      currentRecoveryPublicKey: 'a'.repeat(64),
      nextRecoveryPublicKey: 'b'.repeat(64),
      signingPublicKey: '{"kty":"EC"}',
      envelopePurpose: 'device-wrap',
      envelope: 'opaque-envelope',
    };

    return {
      transcript: new VaultRotationTranscript(snapshot),
      proof: {
        deviceSignature: 'device-signature',
        recoverySignature: 'recovery-signature',
      },
    };
  };
