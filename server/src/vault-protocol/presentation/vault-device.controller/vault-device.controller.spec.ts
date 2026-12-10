import type { CurrentUserPayload } from '@shared/auth/current-user';
import { VaultDeviceController } from '@vault-protocol/presentation/vault-device.controller';

describe('VaultDeviceController', () => {
  it('lists devices through the authenticated handler', async () => {
    const handler = {
      list: jest.fn().mockResolvedValue([{ deviceId: 'device-1' }]),
      revoke: jest.fn().mockResolvedValue(undefined),
    };
    const controller = new VaultDeviceController(handler);
    const user: CurrentUserPayload = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    };

    await expect(controller.list(user)).resolves.toEqual([
      { deviceId: 'device-1' },
    ]);
    expect(handler.list).toHaveBeenCalledWith(user);
  });
});
