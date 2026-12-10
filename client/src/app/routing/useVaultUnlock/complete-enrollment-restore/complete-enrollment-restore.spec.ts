import { beforeEach, describe, expect, it, vi } from 'vitest';

import { completeEnrollmentRestore } from '#app/routing/useVaultUnlock/complete-enrollment-restore/complete-enrollment-restore';

interface RestoreContext {
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly deviceId: string;
}

interface VaultSyncMaterialFixture {
  readonly context: RestoreContext;
}

const { mockRequireVaultSyncMaterial, mockCompleteRemoteRestore } = vi.hoisted(
  () => ({
    mockRequireVaultSyncMaterial: vi.fn<() => VaultSyncMaterialFixture>(),
    mockCompleteRemoteRestore:
      vi.fn<
        (context: RestoreContext, assertCurrent: () => void) => Promise<void>
      >(),
  }),
);

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    requireVaultSyncMaterial: mockRequireVaultSyncMaterial,
  },
}));

vi.mock('#shared/adapters/persistence/dexie/complete-remote-restore', () => ({
  completeRemoteRestore: mockCompleteRemoteRestore,
}));

describe('completeEnrollmentRestore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireVaultSyncMaterial.mockReturnValue({
      context: {
        accountId: 'account-1',
        workspaceId: 'workspace-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
      },
    });
    mockCompleteRemoteRestore.mockResolvedValue(undefined);
  });

  it('checks the current flow before and after restoring the remote vault', async () => {
    const assertCurrent = vi.fn<() => void>();

    await completeEnrollmentRestore(assertCurrent);

    expect(assertCurrent).toHaveBeenCalledTimes(2);
    expect(mockCompleteRemoteRestore).toHaveBeenCalledWith(
      {
        accountId: 'account-1',
        workspaceId: 'workspace-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
      },
      assertCurrent,
    );
  });
});
