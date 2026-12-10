import { describe, expect, it } from 'vitest';

import { isSyncSnapshot } from '#shared/api/vault-protocol/sync-snapshot-api/is-sync-snapshot';

describe('isSyncSnapshot', () => {
  const validSnapshot = {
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

  it('accepts a fully bound opaque snapshot', () => {
    expect(isSyncSnapshot(validSnapshot)).toBe(true);
  });

  it.each([
    undefined,
    { ...validSnapshot, revision: 0 },
    { ...validSnapshot, unexpected: 'field' },
    { ...validSnapshot, ciphertext: null },
  ])('rejects invalid or non-allowlisted snapshots %#', (snapshot) => {
    expect(isSyncSnapshot(snapshot)).toBe(false);
  });
});
