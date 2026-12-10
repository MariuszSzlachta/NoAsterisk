import type { CurrentUserPayload } from '@shared/auth/current-user';
import { WebauthnChallengeController } from '@vault-protocol/presentation/webauthn-challenge.controller';

describe('WebauthnChallengeController', () => {
  it('formats the returned challenge and applies required user verification', async () => {
    const handler = {
      create: jest.fn().mockResolvedValue({
        challenge: 'challenge-1',
        expiresAt: new Date('2026-09-12T00:00:00.000Z'),
        type: 'authentication',
      }),
    };
    const controller = new WebauthnChallengeController(handler);
    const user: CurrentUserPayload = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    };

    await expect(
      controller.create(user, {
        vaultId: 'vault-1',
        deviceId: 'device-1',
        type: 'authentication',
      }),
    ).resolves.toEqual({
      challenge: 'challenge-1',
      expiresAt: '2026-09-12T00:00:00.000Z',
      type: 'authentication',
      userVerification: 'required',
    });
  });
});
