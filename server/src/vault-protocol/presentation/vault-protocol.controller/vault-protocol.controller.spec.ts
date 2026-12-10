import type { CurrentUserPayload } from '@shared/auth/current-user';
import { VaultProtocolController } from '@vault-protocol/presentation/vault-protocol.controller';

describe('VaultProtocolController', () => {
  it('issues a server share for the requested device and authenticated user', async () => {
    const issueServerShare = {
      execute: jest.fn().mockResolvedValue({
        serverShare: 'opaque-share',
        expiresAt: '2026-09-12T00:01:00.000Z',
      }),
    };
    const rotateVault = {
      execute: jest.fn().mockResolvedValue({ status: 'rotated' }),
    };
    const controller = new VaultProtocolController(
      issueServerShare,
      rotateVault,
    );
    const user: CurrentUserPayload = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    };

    await expect(
      controller.issue(user, { deviceId: 'device-1' }),
    ).resolves.toEqual({
      serverShare: 'opaque-share',
      expiresAt: '2026-09-12T00:01:00.000Z',
    });
    expect(issueServerShare.execute).toHaveBeenCalledWith({
      user,
      deviceId: 'device-1',
    });
  });
});
