import { describe, expect, it } from 'vitest';

import { restoreRecoveryCode } from '#shared/adapters/vault-protocol/recovery-code/restore';

describe('restoreRecoveryCode', () => {
  it('restores a VMK after checksum verification', async () => {
    await expect(
      restoreRecoveryCode(`${'0'.repeat(64)}66687aad`),
    ).resolves.toEqual(new Uint8Array(32));
  });

  it('rejects truncated or checksum-tampered recovery codes', async () => {
    await expect(restoreRecoveryCode('0'.repeat(70))).rejects.toThrow(
      'Invalid recovery code',
    );
    await expect(
      restoreRecoveryCode(`${'0'.repeat(64)}66687aae`),
    ).rejects.toThrow('Invalid recovery code');
  });
});
