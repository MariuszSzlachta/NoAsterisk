import { describe, expect, it } from 'vitest';

import { InvalidRecoveryBackupError } from '#shared/adapters/vault-protocol/recovery-backup/decode/invalid-recovery-backup-error';

describe('InvalidRecoveryBackupError', () => {
  it('provides a stable typed error for invalid recovery material', () => {
    const error = new InvalidRecoveryBackupError();

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('InvalidRecoveryBackupError');
    expect(error.message).toBe('Invalid recovery backup');
  });
});
