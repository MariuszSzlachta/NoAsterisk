import { PasskeyAuthController } from '@vault-protocol/presentation/passkey-auth.controller';
import type { PasskeyLoginHandler } from '@vault-protocol/application/passkey-login.handler';

describe('PasskeyAuthController', () => {
  it('sets the refresh token cookie and omits the token from the response body', async () => {
    const handler = {
      createOptions: jest.fn(),
      verify: jest.fn().mockResolvedValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: { id: 'user-1', email: 'member@example.com', role: 'Member' },
      }),
    } satisfies Pick<PasskeyLoginHandler, 'createOptions' | 'verify'>;
    const controller = new PasskeyAuthController(handler);
    const response = {
      cookie: jest.fn(),
      setHeader: jest.fn(),
    };

    await expect(
      controller.verify(
        {
          email: 'member@example.com',
          challenge: 'challenge-value',
          assertion: {
            id: 'credential-1',
            rawId: 'cmF3',
            type: 'public-key',
            response: {
              clientDataJSON: 'Y2xpZW50',
              authenticatorData: 'YXV0aA',
              signature: 'c2ln',
            },
          },
        },
        response,
      ),
    ).resolves.toEqual({
      accessToken: 'access-token',
      user: { id: 'user-1', email: 'member@example.com', role: 'Member' },
    });
    expect(response.cookie).toHaveBeenCalledWith(
      'budget_refresh_token',
      'refresh-token',
      expect.objectContaining({ httpOnly: true, sameSite: 'strict' }),
    );
    expect(handler.verify).toHaveBeenCalledWith(
      'member@example.com',
      'challenge-value',
      expect.objectContaining({ id: 'credential-1' }),
    );
  });
});
