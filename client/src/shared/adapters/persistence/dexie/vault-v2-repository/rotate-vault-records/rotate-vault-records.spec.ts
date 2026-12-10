import { describe, expect, it } from 'vitest';

import { rotateRecords } from '#shared/adapters/persistence/dexie/vault-v2-repository/rotate-vault-records/rotate-records';
import { rotateVaultRecords } from '#shared/adapters/persistence/dexie/vault-v2-repository/rotate-vault-records/rotate-vault-records';

describe('rotateVaultRecords', () => {
  it('exposes the rotation implementation through an immutable facade', () => {
    expect(rotateVaultRecords.rotate).toBe(rotateRecords);
    expect(Object.isFrozen(rotateVaultRecords)).toBe(true);
  });
});
