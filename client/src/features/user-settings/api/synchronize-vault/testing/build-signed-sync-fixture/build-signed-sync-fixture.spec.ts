import { describe, expect, it } from 'vitest';

import { buildSignedSyncFixture } from '#features/user-settings/api/synchronize-vault/testing/build-signed-sync-fixture';

describe('buildSignedSyncFixture', () => {
  it('returns a snapshot bound to its created encrypted envelope', async () => {
    const fixture = await buildSignedSyncFixture();

    try {
      expect(fixture.snapshot).toMatchObject({
        vaultId: fixture.material.context.vaultId,
        keyId: fixture.material.context.keyId,
        deviceId: fixture.material.context.deviceId,
        revision: fixture.created.state.revision,
        envelopeHash: fixture.created.state.envelopeHash,
      });
    } finally {
      fixture.vmk.fill(0);
    }
  });
});
