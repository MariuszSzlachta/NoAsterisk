import { describe, expect, it } from 'vitest';

import { shouldResetVaultUnlockAttempt } from '#app/routing/useVaultUnlock/vault-unlock-state';

describe('shouldResetVaultUnlockAttempt', () => {
  it('resets the automatic attempt only when the account context changes', () => {
    expect(
      shouldResetVaultUnlockAttempt(
        'account-1:workspace-1',
        'account-1:workspace-1',
      ),
    ).toBe(false);
    expect(
      shouldResetVaultUnlockAttempt(
        'account-1:workspace-1',
        'account-2:workspace-1',
      ),
    ).toBe(true);
  });
});
