import type { SyncSnapshot } from '@vault-protocol/domain/ports/sync-snapshot';

export const syncSnapshotFixture: SyncSnapshot = {
  vaultId: 'vault-1',
  keyId: 'key-1',
  deviceId: 'device-1',
  revision: 1,
  previousEnvelopeHash: '',
  envelopeHash: 'hash-1',
  header: '{}',
  ciphertext: 'ciphertext-only',
  signature: 'signature',
  signingPublicKey: '{"kty":"EC","crv":"P-256","x":"public-x","y":"public-y"}',
  createdAt: '2026-09-11T00:00:00.000Z',
};
