import { describe, expect, it } from 'vitest';

import { encodeRecoveryCode } from '#shared/adapters/vault-protocol/recovery-code/encode';

describe('encodeRecoveryCode', () => {
  it('encodes a 256-bit VMK and its checksum', async () => {
    await expect(encodeRecoveryCode(new Uint8Array(32))).resolves.toBe(
      `${'0'.repeat(64)}66687aad`,
    );
  });

  it('rejects a VMK with the wrong length', async () => {
    await expect(encodeRecoveryCode(new Uint8Array(31))).rejects.toThrow(
      'Invalid VMK',
    );
  });
});
