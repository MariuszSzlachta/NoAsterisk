import { describe, expect, it, vi } from 'vitest';

import { issueVaultCheckpoint } from '#features/user-settings/api/issue-vault-checkpoint';
import type { VaultCheckpointRequest } from '#features/user-settings/model/vault-checkpoint-qr';
import { encryptedPersistence } from '#shared/adapters/persistence';

const request: VaultCheckpointRequest = {
  kind: 'vault-checkpoint-request',
  version: 1,
  accountId: 'account',
  workspaceId: 'workspace',
  vaultId: 'vault',
  keyId: 'key',
  destinationDeviceId: 'other-device',
  challenge: '65cb9d62-2ffe-4f4a-af09-83216954cbd0',
};

describe('issueVaultCheckpoint', () => {
  it('checks the ceremony before reading vault sync material', async () => {
    const failure = new Error('ceremony expired');
    const assertCeremonyCurrent = vi.fn<() => void>(() => {
      throw failure;
    });
    const requireMaterial = vi.spyOn(
      encryptedPersistence,
      'requireVaultSyncMaterial',
    );

    await expect(
      issueVaultCheckpoint(request, assertCeremonyCurrent),
    ).rejects.toBe(failure);
    expect(requireMaterial).not.toHaveBeenCalled();
  });
});
