import { describe, expect, it } from 'vitest';

import { createSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/create-snapshot';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';

describe('createSyncSnapshot', () => {
  it('returns a signed transport, envelope and matching revision state', async () => {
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
      plaintext: '{"items":[]}',
      context,
      revision: 1,
      previousEnvelopeHash: '',
      syncKey: keys.sync,
      signingKey: signingKeys.privateKey,
    });

    expect(created.transport.length).toBeGreaterThan(0);
    expect(created.envelope.header.revision).toBe(1);
    expect(created.state.revision).toBe(1);
    expect(created.state.envelopeHash).toBe(
      await vaultProtocol.hashEnvelope(created.envelope),
    );
  });
});
