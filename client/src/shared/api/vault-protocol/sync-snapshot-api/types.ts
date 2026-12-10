export interface SyncSnapshot {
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

export interface SyncSnapshotResponse {
  readonly status: 'empty' | 'available';
  readonly snapshot?: SyncSnapshot;
}

export interface SaveSyncSnapshotResult {
  readonly status: 'saved';
  readonly revision: number;
  readonly envelopeHash: string;
}
