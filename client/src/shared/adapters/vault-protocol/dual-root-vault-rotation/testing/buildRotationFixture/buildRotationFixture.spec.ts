import { describe, expect, it } from 'vitest';

import { buildRotationFixture } from '#shared/adapters/vault-protocol/dual-root-vault-rotation/testing/buildRotationFixture/buildRotationFixture';

describe('buildRotationFixture', () => {
  it('builds a self-consistent rotation context and recovery material', async () => {
    const fixture = await buildRotationFixture();

    expect(fixture.bootstrap).toMatchObject(fixture.material.context);
    expect(fixture.pending.currentKeyId).toBe(fixture.material.context.keyId);
    expect(fixture.pending.nextKeyId).toBe(fixture.nextMaterial.context.keyId);
    expect(fixture.pending.transcript).toEqual(fixture.transcript);
    expect(fixture.backup).not.toBe(fixture.nextBackup);
    expect(fixture.material.context.vaultId).toBe(
      fixture.nextMaterial.context.vaultId,
    );
  });
});
