import { isSyncSnapshot } from '#shared/api/vault-protocol/sync-snapshot-api/is-sync-snapshot';
import type { SyncSnapshotResponse } from '#shared/api/vault-protocol/sync-snapshot-api/types';
import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonValue } from '#shared/types/json-value';

export const parseSyncSnapshotResponse = (
  value: JsonValue | undefined,
): SyncSnapshotResponse => {
  if (!isJsonObject(value) || !('status' in value)) {
    throw new Error('Invalid sync snapshot response');
  }

  const response = value;
  if (response.status === 'empty') {
    return { status: 'empty' };
  }

  if (response.status === 'available' && isSyncSnapshot(response.snapshot)) {
    return { status: 'available', snapshot: response.snapshot };
  }

  throw new Error('Invalid sync snapshot response');
};
