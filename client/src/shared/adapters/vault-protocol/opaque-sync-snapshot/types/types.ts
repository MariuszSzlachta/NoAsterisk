import type { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';

export interface SnapshotContext {
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly deviceId: string;
}

export interface SyncSnapshotInput {
  readonly plaintext: string;
  readonly context: SnapshotContext;
  readonly revision: number;
  readonly previousEnvelopeHash: string;
  readonly signingKey: CryptoKey;
  readonly syncKey: CryptoKey;
  readonly createdAt?: string;
}

export interface SyncSnapshotState {
  readonly revision: number;
  readonly envelopeHash?: string;
}

export interface CreatedSyncSnapshot {
  readonly transport: string;
  readonly envelope: Awaited<ReturnType<typeof vaultProtocol.createSnapshot>>;
  readonly state: { readonly revision: number; readonly envelopeHash: string };
}
