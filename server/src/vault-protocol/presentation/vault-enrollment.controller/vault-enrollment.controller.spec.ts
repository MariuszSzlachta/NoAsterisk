import type { CurrentUserPayload } from '@shared/auth/current-user';
import { VaultEnrollmentController } from '@vault-protocol/presentation/vault-enrollment.controller';

describe('VaultEnrollmentController', () => {
  it('adds authenticated scope to a prepare request', async () => {
    const handler = {
      prepare: jest.fn().mockResolvedValue({ challenge: 'challenge-1' }),
      finalize: jest.fn().mockResolvedValue(undefined),
      confirm: jest.fn().mockResolvedValue(undefined),
    };
    const controller = new VaultEnrollmentController(handler);
    const user: CurrentUserPayload = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    };
    const request = {
      deviceId: 'device-1',
      recoveryConfirmed: true,
    } satisfies Parameters<VaultEnrollmentController['prepare']>[1];

    await expect(controller.prepare(user, request)).resolves.toEqual({
      challenge: 'challenge-1',
    });
    expect(handler.prepare).toHaveBeenCalledWith({ ...request, user });
  });
});
