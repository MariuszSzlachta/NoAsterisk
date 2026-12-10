import { describe, expect, it } from 'vitest';

import { recoveryBackupFormat } from '#shared/adapters/vault-protocol/recovery-backup/constants';

describe('recoveryBackupFormat', () => {
  it('defines the versioned payload and encoding lengths', () => {
    expect(recoveryBackupFormat).toEqual({
      prefix: 'BF2:',
      checksumDomain: 'budgetflow/recovery-backup/v2\u0000',
      secretBytes: 32,
      payloadBytes: 64,
      checksumBytes: 4,
      encodedLength: 140,
    });
  });
});
