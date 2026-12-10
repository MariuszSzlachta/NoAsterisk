import { describe, expect, it } from 'vitest';

import { buildRemoteFixture } from '#app/routing/useVaultUnlock/prepare-enrollment-restore/testing/build-remote-fixture/build-remote-fixture';

describe('buildRemoteFixture', () => {
  it('creates a scoped remote snapshot that matches its payload', async () => {
    const fixture = await buildRemoteFixture();

    try {
      expect(fixture.context.accountId.startsWith('test-')).toBe(true);
      expect(fixture.snapshot).toMatchObject({
        vaultId: fixture.context.vaultId,
        keyId: fixture.context.keyId,
        deviceId: fixture.context.deviceId,
        revision: 7,
      });
      expect(fixture.payload.transactions).toHaveLength(1);
    } finally {
      await fixture.dispose();
    }
  });
});
