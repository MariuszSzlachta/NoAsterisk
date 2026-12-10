import { MAX_OPAQUE_SNAPSHOT_TRANSPORT_BYTES } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/constants';
import { bytesToBinaryString } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/encode-transport/bytes-to-binary-string';

export const encodeOpaqueSnapshotTransport = (value: string): string => {
  const bytes = new TextEncoder().encode(value);
  if (bytes.length > MAX_OPAQUE_SNAPSHOT_TRANSPORT_BYTES) {
    throw new Error('Sync snapshot exceeds protocol limit');
  }

  return btoa(bytesToBinaryString(bytes));
};
