import { describe, expect, it } from 'vitest';

import { mapCreatedSnapshot } from '#features/user-settings/api/synchronize-vault/map-created-snapshot';
import { buildSignedSyncFixture } from '#features/user-settings/api/synchronize-vault/testing/build-signed-sync-fixture';
import { verifyRemoteSnapshot } from '#features/user-settings/api/synchronize-vault/verify-remote-snapshot';
import { deviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key';
import { opaqueSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot';

describe('verifyRemoteSnapshot', () => {
  it('should authenticate the native encrypted snapshot and reject missing watermarks, tampering and cancellation', async () => {
    const fixture = await buildSignedSyncFixture();
    try {
      const metadata = {
        observedRevision: fixture.snapshot.revision,
        highWaterEnvelopeHash: fixture.snapshot.envelopeHash,
      };
      await expect(
        verifyRemoteSnapshot(
          fixture.snapshot,
          fixture.material,
          false,
          metadata,
          () => {},
        ),
      ).resolves.toBeUndefined();
      await expect(
        verifyRemoteSnapshot(
          fixture.snapshot,
          fixture.material,
          false,
          { observedRevision: undefined, highWaterEnvelopeHash: undefined },
          () => {},
        ),
      ).rejects.toThrow('high-water');
      await expect(
        verifyRemoteSnapshot(
          { ...fixture.snapshot, ciphertext: 'tampered' },
          fixture.material,
          true,
          metadata,
          () => {},
        ),
      ).rejects.toThrow('Snapshot signature verification failed');
      await expect(
        verifyRemoteSnapshot(
          fixture.snapshot,
          fixture.material,
          false,
          metadata,
          () => {
            throw new Error('Cancelled');
          },
        ),
      ).rejects.toThrow('Cancelled');
    } finally {
      fixture.vmk.fill(0);
    }
  });

  it('should keep the trusted floor when force is requested for an older snapshot', async () => {
    const fixture = await buildSignedSyncFixture();
    try {
      await expect(
        verifyRemoteSnapshot(
          fixture.snapshot,
          fixture.material,
          true,
          {
            observedRevision: fixture.snapshot.revision + 1,
            highWaterEnvelopeHash: 'newer-high-water',
          },
          () => {},
        ),
      ).rejects.toThrow('rollback');
    } finally {
      fixture.vmk.fill(0);
    }
  });

  it('rejects a valid snapshot when a known device missed its predecessor', async () => {
    const fixture = await buildSignedSyncFixture();
    try {
      const writerKey = await deviceSigningKey.generate();
      const writer = {
        context: { ...fixture.material.context, deviceId: 'other-device' },
        signingKey: writerKey.privateKey,
        verifyKey: writerKey.publicKey,
        syncKey: fixture.material.syncKey,
      };
      const second = await opaqueSyncSnapshot.create({
        ...writer,
        plaintext: '{}',
        revision: 2,
        previousEnvelopeHash: fixture.snapshot.envelopeHash,
      });
      const third = await opaqueSyncSnapshot.create({
        ...writer,
        plaintext: '{}',
        revision: 3,
        previousEnvelopeHash: second.state.envelopeHash,
      });
      const latest = await mapCreatedSnapshot(writer, third);
      const skipped = await opaqueSyncSnapshot.create({
        ...writer,
        plaintext: '{}',
        revision: 3,
        previousEnvelopeHash: fixture.snapshot.envelopeHash,
      });
      const skipsRevision = await mapCreatedSnapshot(writer, skipped);

      await expect(
        verifyRemoteSnapshot(
          latest,
          fixture.material,
          true,
          {
            observedRevision: fixture.snapshot.revision,
            highWaterEnvelopeHash: fixture.snapshot.envelopeHash,
          },
          () => {},
        ),
      ).rejects.toThrow('Snapshot chain mismatch');
      await expect(
        verifyRemoteSnapshot(
          skipsRevision,
          fixture.material,
          true,
          {
            observedRevision: fixture.snapshot.revision,
            highWaterEnvelopeHash: fixture.snapshot.envelopeHash,
          },
          () => {},
        ),
      ).rejects.toThrow('Snapshot chain mismatch');

      await expect(
        verifyRemoteSnapshot(
          latest,
          fixture.material,
          true,
          {
            observedRevision: second.state.revision,
            highWaterEnvelopeHash: second.state.envelopeHash,
          },
          () => {},
        ),
      ).resolves.toBeUndefined();
    } finally {
      fixture.vmk.fill(0);
    }
  });
});
