import { describe, expect, it } from 'vitest';

import { decodeOpaqueSnapshotTransport } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/decode-transport';
import { encodeOpaqueSnapshotTransport } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/encode-transport';

describe('encodeOpaqueSnapshotTransport', () => {
  it('encodes UTF-8 snapshot content into standard base64 transport', () => {
    const transport = encodeOpaqueSnapshotTransport('snapshot ✓');

    expect(transport).toBe(
      btoa(
        new TextEncoder()
          .encode('snapshot ✓')
          .reduce((binary, byte) => binary + String.fromCharCode(byte), ''),
      ),
    );
    expect(decodeOpaqueSnapshotTransport(transport)).toBe('snapshot ✓');
  });
});
