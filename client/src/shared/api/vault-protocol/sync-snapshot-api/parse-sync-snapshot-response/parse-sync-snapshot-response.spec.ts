import { describe, expect, it } from 'vitest';

import { parseSyncSnapshotResponse } from '#shared/api/vault-protocol/sync-snapshot-api/parse-sync-snapshot-response';

describe('parseSyncSnapshotResponse', () => {
  it('maps an empty response to the empty state', () => {
    expect(parseSyncSnapshotResponse({ status: 'empty' })).toEqual({
      status: 'empty',
    });
  });

  it('retains the validated snapshot for an available response', () => {
    const snapshot = {
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      revision: 1,
      previousEnvelopeHash: 'previous',
      envelopeHash: 'current',
      header: 'opaque-header',
      ciphertext: 'opaque-ciphertext',
      signature: 'signature',
      signingPublicKey: 'public-key',
      createdAt: '2026-09-12T00:00:00.000Z',
    };

    expect(
      parseSyncSnapshotResponse({ status: 'available', snapshot }),
    ).toEqual({ status: 'available', snapshot });
  });

  it('rejects an invalid or incomplete response', () => {
    expect(() => parseSyncSnapshotResponse({ status: 'available' })).toThrow(
      'Invalid sync snapshot response',
    );
  });
});
