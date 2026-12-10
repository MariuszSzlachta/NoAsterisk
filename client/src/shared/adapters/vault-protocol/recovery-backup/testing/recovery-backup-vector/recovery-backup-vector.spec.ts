import { describe, expect, it } from 'vitest';

import { decodeRecoveryBackup } from '#shared/adapters/vault-protocol/recovery-backup/decode';
import { buildRecoveryBackupVector } from '#shared/adapters/vault-protocol/recovery-backup/testing/recovery-backup-vector';

describe('buildRecoveryBackupVector', () => {
  it('returns a synthetic backup code that decodes to its test material', async () => {
    const vector = buildRecoveryBackupVector();
    const decoded = await decodeRecoveryBackup(vector.code);

    expect(decoded).toEqual({
      vmk: vector.vmk,
      recoverySeed: vector.recoverySeed,
    });
  });
});
