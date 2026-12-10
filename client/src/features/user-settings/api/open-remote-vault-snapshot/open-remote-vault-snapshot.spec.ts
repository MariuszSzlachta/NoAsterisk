import { describe, expect, it } from 'vitest';

import { openRemoteVaultSnapshot } from '#features/user-settings/api/open-remote-vault-snapshot';
import { buildSignedSyncFixture } from '#features/user-settings/api/synchronize-vault/testing/build-signed-sync-fixture';

describe('openRemoteVaultSnapshot', () => {
  it('opens the plaintext after validating the signed snapshot binding', async () => {
    const fixture = await buildSignedSyncFixture();

    try {
      await expect(
        openRemoteVaultSnapshot(
          fixture.snapshot,
          fixture.material,
          { observedRevision: 0 },
          () => undefined,
        ),
      ).resolves.toBe('{}');
    } finally {
      fixture.vmk.fill(0);
    }
  });
});
