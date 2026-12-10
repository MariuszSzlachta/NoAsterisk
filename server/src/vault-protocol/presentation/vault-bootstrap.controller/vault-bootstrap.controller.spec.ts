import type { CurrentUserPayload } from '@shared/auth/current-user';
import { VaultBootstrapController } from '@vault-protocol/presentation/vault-bootstrap.controller';

describe('VaultBootstrapController', () => {
  it('resolves bootstrap data using the authenticated account and workspace', async () => {
    const handler = {
      execute: jest.fn().mockResolvedValue({ status: 'empty' }),
    };
    const controller = new VaultBootstrapController(handler);
    const user: CurrentUserPayload = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    };

    await expect(controller.get(user, 'device-1')).resolves.toEqual({
      status: 'empty',
    });
    expect(handler.execute).toHaveBeenCalledWith(
      'user-1',
      'workspace-1',
      'device-1',
    );
  });
});
