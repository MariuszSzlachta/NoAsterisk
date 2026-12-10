import { describe, expect, it } from 'vitest';

import { createSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/create-snapshot';
import { openSyncSnapshotEnvelope } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/open-snapshot-envelope';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';

describe('openSyncSnapshotEnvelope', () => {
  it('decrypts an already parsed and signed envelope', async () => {
    const context = {
      accountId: 'account-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
    };
    const keys = await vaultProtocol.deriveKeys(
      vaultProtocol.generateVmk(),
      context,
    );
    const signingKeys = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['sign', 'verify'],
    );
    const created = await createSyncSnapshot({
      plaintext: '{"payload":"envelope-data"}',
      context,
      revision: 1,
      previousEnvelopeHash: '',
      syncKey: keys.sync,
      signingKey: signingKeys.privateKey,
    });

    await expect(
      openSyncSnapshotEnvelope(
        created.envelope,
        context,
        keys.sync,
        signingKeys.publicKey,
        { revision: 0, envelopeHash: '' },
      ),
    ).resolves.toBe('{"payload":"envelope-data"}');
  });
});
