import { OPAQUE_SNAPSHOT_BINARY_CHUNK_SIZE } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/encode-transport/bytes-to-binary-string/chunk-size';

export const bytesToBinaryString = (bytes: Uint8Array): string =>
  Array.from(
    { length: Math.ceil(bytes.length / OPAQUE_SNAPSHOT_BINARY_CHUNK_SIZE) },
    (_, index) =>
      String.fromCharCode(
        ...bytes.subarray(
          index * OPAQUE_SNAPSHOT_BINARY_CHUNK_SIZE,
          (index + 1) * OPAQUE_SNAPSHOT_BINARY_CHUNK_SIZE,
        ),
      ),
  ).join('');
