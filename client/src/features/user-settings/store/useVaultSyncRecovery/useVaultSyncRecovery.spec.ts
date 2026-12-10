import { describe, expect, it } from 'vitest';

import { useVaultSyncRecovery } from '#features/user-settings/store/useVaultSyncRecovery';

describe('useVaultSyncRecovery', () => {
  it('stores and clears a recovery notice', () => {
    const notice = { generation: 3, revision: 12 };

    useVaultSyncRecovery.getState().setNotice(notice);
    expect(useVaultSyncRecovery.getState().notice).toEqual(notice);

    useVaultSyncRecovery.getState().setNotice(undefined);
    expect(useVaultSyncRecovery.getState().notice).toBeUndefined();
  });
});
