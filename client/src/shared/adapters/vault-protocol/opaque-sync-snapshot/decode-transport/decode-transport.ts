import { MAX_OPAQUE_SNAPSHOT_TRANSPORT_BYTES } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/constants';
import { opaqueSnapshotBase64Pattern } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/decode-transport/base64';
import { OPAQUE_SNAPSHOT_BASE64_ENCODING_RATIO } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/decode-transport/base64-encoding-ratio';
import { OPAQUE_SNAPSHOT_BASE64_QUANTUM } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/decode-transport/base64-quantum';
import { binaryStringToBytes } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/decode-transport/binary-string-to-bytes';

export const decodeOpaqueSnapshotTransport = (value: string): string => {
  if (
    value.length >
    Math.ceil(
      MAX_OPAQUE_SNAPSHOT_TRANSPORT_BYTES *
        OPAQUE_SNAPSHOT_BASE64_ENCODING_RATIO,
    )
  ) {
    throw new Error('Sync snapshot exceeds protocol limit');
  }

  if (
    value.length % OPAQUE_SNAPSHOT_BASE64_QUANTUM !== 0 ||
    !opaqueSnapshotBase64Pattern.test(value)
  ) {
    throw new Error('Invalid sync snapshot');
  }

  const decoded = atob(value);
  const bytes = binaryStringToBytes(decoded);
  if (bytes.length > MAX_OPAQUE_SNAPSHOT_TRANSPORT_BYTES) {
    throw new Error('Sync snapshot exceeds protocol limit');
  }

  return new TextDecoder().decode(bytes);
};
