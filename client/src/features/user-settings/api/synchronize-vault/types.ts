import type { VaultRecords } from '#features/user-settings/model/vault-payload';
import type { VaultSessionContext } from '#shared/adapters/persistence/session/assert-vault-session-current/types';

export interface RemoteVaultSnapshot {
  readonly vaultId: string;
  readonly keyId: string;
  readonly deviceId: string;
  readonly revision: number;
  readonly previousEnvelopeHash: string;
  readonly envelopeHash: string;
  readonly header: string;
  readonly ciphertext: string;
  readonly signature: string;
  readonly signingPublicKey: string;
  readonly createdAt: string;
}

export type VaultSyncResult =
  | { readonly status: 'saved'; readonly snapshot: RemoteVaultSnapshot }
  | { readonly status: 'noop'; readonly snapshot?: RemoteVaultSnapshot }
  | {
      readonly status: 'recovery-required';
      readonly snapshot: RemoteVaultSnapshot;
    }
  | { readonly status: 'conflict'; readonly snapshot?: RemoteVaultSnapshot };
export interface VaultSyncHighWater {
  readonly observedRevision: number | undefined;
  readonly highWaterEnvelopeHash?: string;
}

export interface VaultSyncOptions {
  readonly records: VaultRecords;
  readonly force?: boolean;
}

export interface PendingUpload {
  readonly generation: number;
  readonly context: VaultSessionContext;
  readonly observedRevision: number | undefined;
  readonly highWaterEnvelopeHash: string | undefined;
  readonly snapshot: RemoteVaultSnapshot;
  readonly mutationVersion: number;
}
