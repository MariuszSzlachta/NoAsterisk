import type { RotationTranscriptSnapshot } from '#shared/adapters/vault-protocol/rotation-transcript';

export interface VaultV2EnvelopeHeader {
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly collection: string;
  readonly recordId: string;
  readonly formatVersion: 2;
  readonly cryptoSuite: 'HKDF-SHA256/AES-256-GCM';
  readonly nonce: string;
}

export interface VaultV2RecordEnvelope {
  readonly id: string;
  readonly collection: string;
  readonly header: VaultV2EnvelopeHeader;
  readonly ciphertext: string;
  readonly updatedAt: number;
}

export interface VaultV2RotationJournal {
  readonly recoveryBackupConfirmed?: true;
  readonly currentKeyId: string;
  readonly nextKeyId: string;
  readonly idempotencyKey: string;
  readonly envelopePurpose: 'device-wrap' | 'passkey-wrap';
  readonly envelope: string;
  readonly passkeyEnvelope?: string;
  /** Public transcript context; envelopes and roots remain separately encrypted. */
  readonly transcript?: RotationTranscriptSnapshot;
  readonly currentVmkEnvelope: {
    readonly header: VaultV2EnvelopeHeader;
    readonly ciphertext: string;
  };
  readonly nextVmkEnvelope: {
    readonly header: VaultV2EnvelopeHeader;
    readonly ciphertext: string;
  };
}

export interface VaultV2Metadata {
  readonly id: 'vault';
  readonly protocolVersion: 2;
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly deviceId: string;
  readonly createdAt: number;
  readonly localShare?: CryptoKey;
  readonly signingKeyPair: CryptoKeyPair;
  readonly sentinel: {
    readonly header: VaultV2EnvelopeHeader;
    readonly ciphertext: string;
  };
  readonly pendingRotation?: VaultV2RotationJournal;
  readonly requiresRemoteRestore?: boolean;
}
