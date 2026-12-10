import type { SyncSnapshot } from '@vault-protocol/domain/ports/sync-snapshot/types';

export interface SyncSnapshotRepository {
  findLatest(
    userId: string,
    workspaceId: string,
    vaultId: string,
  ): Promise<SyncSnapshot | undefined>;
  saveIfCurrent(
    userId: string,
    workspaceId: string,
    snapshot: SyncSnapshot,
    expectedRevision: number,
  ): Promise<'saved' | 'conflict' | 'forbidden'>;
}
