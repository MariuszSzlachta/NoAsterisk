import type { VaultRotationTranscriptSnapshot } from '@vault-protocol/domain/value-objects/vault-rotation-transcript/types';
import type { VaultRotationTranscriptFixtures } from '@vault-protocol/domain/value-objects/vault-rotation-transcript/__test-helpers__/create-vault-rotation-transcript-fixtures/types';

export const createVaultRotationTranscriptFixtures =
  (): VaultRotationTranscriptFixtures => {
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
      signingPublicKey: JSON.stringify({
        kty: 'EC',
        crv: 'P-256',
        x: 'x',
        y: 'y',
      }),
      envelopePurpose: 'device-wrap',
      envelope: 'opaque-device-envelope',
    };

    const invalidSnapshots: readonly VaultRotationTranscriptSnapshot[] = [
      { ...snapshot, currentKeyId: snapshot.nextKeyId },
      { ...snapshot, nextRecoveryPublicKey: snapshot.currentRecoveryPublicKey },
      { ...snapshot, challenge: '!'.repeat(43) },
      { ...snapshot, envelope: '' },
      {
        ...snapshot,
        envelopePurpose: 'passkey-wrap',
        passkeyEnvelope: 'secondary',
      },
    ];

    return { snapshot, invalidSnapshots };
  };
