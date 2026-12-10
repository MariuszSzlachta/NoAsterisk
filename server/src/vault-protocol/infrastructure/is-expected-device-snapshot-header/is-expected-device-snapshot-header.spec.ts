import { isExpectedDeviceSnapshotHeader } from '@vault-protocol/infrastructure/is-expected-device-snapshot-header';

describe('isExpectedDeviceSnapshotHeader', () => {
  it('accepts a header matching the snapshot context', () => {
    const snapshot = {
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      revision: 3,
      previousEnvelopeHash: 'hash-1',
    };
    const header = {
      accountId: 'account-1',
      workspaceId: 'workspace-1',
      vaultId: snapshot.vaultId,
      keyId: snapshot.keyId,
      formatVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      revision: snapshot.revision,
      previousEnvelopeHash: snapshot.previousEnvelopeHash,
      createdByDeviceId: snapshot.deviceId,
      createdAt: '2025-01-01T00:00:00.000Z',
      nonce: 'AAAAAAAAAAAAAAAA',
    };

    expect(isExpectedDeviceSnapshotHeader(header, snapshot)).toBe(true);
  });

  it('rejects a context mismatch, an extra key and non-object input', () => {
    const snapshot = {
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      revision: 3,
      previousEnvelopeHash: 'hash-1',
    };
    const header = {
      accountId: 'account-1',
      workspaceId: 'workspace-1',
      vaultId: snapshot.vaultId,
      keyId: snapshot.keyId,
      formatVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      revision: snapshot.revision,
      previousEnvelopeHash: snapshot.previousEnvelopeHash,
      createdByDeviceId: snapshot.deviceId,
      createdAt: '2025-01-01T00:00:00.000Z',
      nonce: 'AAAAAAAAAAAAAAAA',
    };

    expect(
      isExpectedDeviceSnapshotHeader({ ...header, revision: 4 }, snapshot),
    ).toBe(false);
    expect(
      isExpectedDeviceSnapshotHeader({ ...header, extra: true }, snapshot),
    ).toBe(false);
    expect(isExpectedDeviceSnapshotHeader(undefined, snapshot)).toBe(false);
  });
});
