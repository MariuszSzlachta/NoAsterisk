import { describe, expect, it } from 'vitest';

import { createSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/create-snapshot';
import { openSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/open-snapshot';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';

describe('openSyncSnapshot', () => {
  it('parses and decrypts a valid signed snapshot transport', async () => {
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
      plaintext: '{"payload":"snapshot-data"}',
      context,
      revision: 1,
      previousEnvelopeHash: '',
      syncKey: keys.sync,
      signingKey: signingKeys.privateKey,
    });

    await expect(
      openSyncSnapshot(
        created.transport,
        context,
        keys.sync,
        signingKeys.publicKey,
        { revision: 0, envelopeHash: '' },
      ),
    ).resolves.toBe('{"payload":"snapshot-data"}');
  });
});
