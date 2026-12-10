import type { CurrentUserPayload } from '@shared/auth/current-user';
import { WebauthnCredentialController } from '@vault-protocol/presentation/webauthn-credential.controller';

describe('WebauthnCredentialController', () => {
  it('lists credentials through the authenticated credential handler', async () => {
    const handler = {
      createRegistrationOptions: jest.fn().mockResolvedValue({}),
      verifyRegistration: jest.fn().mockResolvedValue(undefined),
      list: jest.fn().mockResolvedValue([{ credentialId: 'credential-1' }]),
      verifyAuthentication: jest.fn().mockResolvedValue({}),
      revoke: jest.fn().mockResolvedValue(undefined),
    };
    const controller = new WebauthnCredentialController(handler);
    const user: CurrentUserPayload = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    };

    await expect(controller.list(user)).resolves.toEqual([
      { credentialId: 'credential-1' },
    ]);
    expect(handler.list).toHaveBeenCalledWith(user);
  });
});
