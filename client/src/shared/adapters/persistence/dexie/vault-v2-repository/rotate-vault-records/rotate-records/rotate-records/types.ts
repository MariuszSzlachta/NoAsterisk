import type { VaultV2Database } from '#shared/adapters/persistence/dexie/vault-v2-database';
import type { RotationTranscriptSnapshot } from '#shared/adapters/vault-protocol/rotation-transcript';

interface RotationContext {
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly deviceId: string;
}

export interface RotateVaultRecordsInput {
  readonly database: VaultV2Database;
  readonly currentKey: CryptoKey;
  readonly nextKey: CryptoKey;
  readonly nextCheckKey: CryptoKey;
  readonly currentContext: RotationContext;
  readonly nextContext: RotationContext;
  readonly nextLocalShare: CryptoKey | null;
  readonly pendingRotation?: {
    readonly idempotencyKey: string;
    readonly envelopePurpose: 'device-wrap' | 'passkey-wrap';
    readonly envelope: string;
    readonly passkeyEnvelope?: string;
    readonly transcript?: RotationTranscriptSnapshot;
    readonly nextVmk: Uint8Array;
    readonly recoveryBackupConfirmed: true;
  };
  readonly isSessionActive: () => boolean;
}
