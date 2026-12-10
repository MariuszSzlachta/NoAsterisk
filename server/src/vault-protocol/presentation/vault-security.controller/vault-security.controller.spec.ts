import type { CurrentUserPayload } from '@shared/auth/current-user';
import { VaultSecurityController } from '@vault-protocol/presentation/vault-security.controller';

describe('VaultSecurityController', () => {
  it('reports the enabled status after applying the vault security command', async () => {
    const handler = {
      execute: jest.fn().mockResolvedValue(undefined),
      enablePasskeyUnlock: jest.fn().mockResolvedValue(undefined),
      disable: jest.fn().mockResolvedValue(undefined),
    };
    const controller = new VaultSecurityController(handler);
    const user: CurrentUserPayload = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    };
    const request = {
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      passkeyEnvelope: 'opaque-envelope',
      recoveryConfirmed: true,
    } satisfies Parameters<VaultSecurityController['enable']>[1];

    await expect(controller.enable(user, request)).resolves.toEqual({
      status: 'enabled',
    });
    expect(handler.execute).toHaveBeenCalledWith({ user, ...request });
  });
});
