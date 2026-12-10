import { apiClient } from '#shared/api';
import { parseSyncSnapshotResponse } from '#shared/api/vault-protocol/sync-snapshot-api/parse-sync-snapshot-response';
import type {
  SaveSyncSnapshotResult,
  SyncSnapshot,
  SyncSnapshotResponse,
} from '#shared/api/vault-protocol/sync-snapshot-api/types';
import { isJsonObject } from '#shared/lib/is-json-object';

export const syncSnapshotApi = Object.freeze({
  get: async (
    vaultId: string,
    signal?: AbortSignal,
  ): Promise<SyncSnapshotResponse> =>
    parseSyncSnapshotResponse(
      await apiClient.get(
        `/users/me/vault/sync/${encodeURIComponent(vaultId)}`,
        signal === undefined ? undefined : { signal },
      ),
    ),
  put: async (
    snapshot: SyncSnapshot,
    expectedRevision: number,
    signal?: AbortSignal,
  ): Promise<SaveSyncSnapshotResult> => {
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) {
      throw new Error('Invalid sync revision');
    }

    const response = await apiClient.put(
      `/users/me/vault/sync/${encodeURIComponent(snapshot.vaultId)}`,
      snapshot,
      {
        headers: { 'If-Match': String(expectedRevision) },
        ...(signal === undefined ? {} : { signal }),
      },
    );
    if (
      !isJsonObject(response) ||
      !('status' in response) ||
      response.status !== 'saved' ||
      !('revision' in response) ||
      typeof response.revision !== 'number' ||
      !Number.isSafeInteger(response.revision) ||
      response.revision < 1 ||
      !('envelopeHash' in response) ||
      typeof response.envelopeHash !== 'string' ||
      response.envelopeHash.length === 0
    ) {
      throw new Error('Invalid sync snapshot response');
    }

    return {
      status: 'saved',
      revision: response.revision,
      envelopeHash: response.envelopeHash,
    };
  },
});
