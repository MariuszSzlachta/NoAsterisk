import { RefreshHandler } from '@auth/application/commands/refresh.handler';
import type { TokenPort } from '@auth/domain/ports/token';
import type { UserRepository } from '@auth/domain/ports/user.repository';
import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';

describe('RefreshHandler', () => {
  it('persists the incremented token version before issuing rotated tokens', async () => {
    const user = new User(
      'user-1',
      'member@example.com',
      'synthetic-password-hash',
      UserRole.Member,
      'workspace-1',
      new Date('2026-01-01T00:00:00.000Z'),
      undefined,
      undefined,
      4,
    );
    const token: jest.Mocked<TokenPort> = {
      sign: jest.fn().mockReturnValue('access-token'),
      signRefresh: jest.fn().mockReturnValue('refresh-token'),
      verify: jest.fn(),
      verifyRefresh: jest.fn().mockReturnValue({
        sub: user.id,
        workspaceId: user.workspaceId,
        role: user.role,
        tokenVersion: user.tokenVersion,
      }),
    };
    const users: jest.Mocked<UserRepository> = {
      save: jest.fn().mockImplementation(async (savedUser: User) => savedUser),
      findById: jest.fn().mockResolvedValue(user),
      findByEmail: jest.fn(),
      findAll: jest.fn(),
      existsByEmail: jest.fn(),
      delete: jest.fn(),
    };
    const handler = new RefreshHandler(token, users);

    await expect(handler.execute('valid-refresh-token')).resolves.toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });

    expect(users.save).toHaveBeenCalledWith(
      expect.objectContaining({ tokenVersion: 5 }),
    );
    expect(token.sign).toHaveBeenCalledWith(
      expect.objectContaining({
        sub: 'user-1',
        workspaceId: 'workspace-1',
        tokenVersion: 5,
      }),
    );
    expect(token.signRefresh).toHaveBeenCalledWith(
      expect.objectContaining({ tokenVersion: 5 }),
    );
    expect(users.save.mock.invocationCallOrder[0]).toBeLessThan(
      token.sign.mock.invocationCallOrder[0] ?? Number.POSITIVE_INFINITY,
    );
    expect(users.save.mock.invocationCallOrder[0]).toBeLessThan(
      token.signRefresh.mock.invocationCallOrder[0] ?? Number.POSITIVE_INFINITY,
    );
  });
});
