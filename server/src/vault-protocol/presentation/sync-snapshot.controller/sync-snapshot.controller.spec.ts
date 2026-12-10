import type { CurrentUserPayload } from '@shared/auth/current-user';
import { SyncSnapshotController } from '@vault-protocol/presentation/sync-snapshot.controller';

describe('SyncSnapshotController', () => {
  it('reads a vault snapshot using the authenticated account and workspace', async () => {
    const handler = {
      get: jest.fn().mockResolvedValue({ status: 'empty' }),
      put: jest.fn().mockResolvedValue({ status: 'saved' }),
    };
    const controller = new SyncSnapshotController(handler);
    const user: CurrentUserPayload = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    };

    await expect(controller.get(user, 'vault-1')).resolves.toEqual({
      status: 'empty',
    });
    expect(handler.get).toHaveBeenCalledWith(
      'user-1',
      'workspace-1',
      'vault-1',
    );
  });
});
