import { beforeEach, describe, expect, it, vi } from 'vitest';

import { assertRecoveryMatchesVmk } from '#shared/adapters/vault-protocol/high-security/assert-recovery-matches-vmk';
import { recoveryCode } from '#shared/adapters/vault-protocol/recovery-code';

vi.mock('#shared/adapters/vault-protocol/recovery-code', () => ({
  recoveryCode: {
    restore:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/recovery-code').recoveryCode.restore
      >(),
  },
}));

describe('assertRecoveryMatchesVmk', () => {
  beforeEach(() => vi.clearAllMocks());

  it('accepts a recovery value matching the active VMK and clears the restored copy', async () => {
    const restoredVmk = new Uint8Array([3, 5, 8]);
    vi.mocked(recoveryCode.restore).mockResolvedValue(restoredVmk);

    await assertRecoveryMatchesVmk(new Uint8Array([3, 5, 8]), 'synthetic-code');

    expect(restoredVmk.every((byte) => byte === 0)).toBe(true);
  });

  it('rejects a mismatched recovery value and clears the restored copy', async () => {
    const restoredVmk = new Uint8Array([3, 5, 8]);
    vi.mocked(recoveryCode.restore).mockResolvedValue(restoredVmk);

    await expect(
      assertRecoveryMatchesVmk(new Uint8Array([3, 5, 9]), 'synthetic-code'),
    ).rejects.toThrow('Recovery confirmation failed');

    expect(restoredVmk.every((byte) => byte === 0)).toBe(true);
  });
});
