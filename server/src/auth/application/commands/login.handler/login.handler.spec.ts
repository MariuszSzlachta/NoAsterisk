import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import type { PasswordHasherPort } from '@auth/domain/ports/password-hasher.port';
import type { TokenPort } from '@auth/domain/ports/token';
import type { UserRepository } from '@auth/domain/ports/user.repository';
import { LoginHandler } from '@auth/application/commands/login.handler';

describe('LoginHandler', () => {
  it('returns tokens and signs claims for a valid user', async () => {
    const user = new User(
      'user-1',
      'user@example.com',
      '$hashed-password$',
      UserRole.Member,
      'workspace-1',
      new Date('2026-01-02T03:04:05.000Z'),
    );
    const userRepository: jest.Mocked<UserRepository> = {
      save: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn().mockResolvedValue(user),
      findAll: jest.fn(),
      existsByEmail: jest.fn(),
      delete: jest.fn(),
    };
    const passwordHasher: jest.Mocked<PasswordHasherPort> = {
      hash: jest.fn(),
      compare: jest.fn().mockResolvedValue(true),
    };
    const token: jest.Mocked<TokenPort> = {
      sign: jest.fn().mockReturnValue('access-token'),
      signRefresh: jest.fn().mockReturnValue('refresh-token'),
      verify: jest.fn(),
      verifyRefresh: jest.fn(),
    };
    const handler = new LoginHandler(userRepository, passwordHasher, token);

    const result = await handler.execute({
      email: user.email,
      password: 'synthetic-password',
    });
    const payload = token.sign.mock.calls[0]?.[0];

    expect(result).toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      user: {
        id: user.id,
        email: user.email,
        role: UserRole.Member,
        workspaceId: user.workspaceId,
      },
    });
    expect(passwordHasher.compare).toHaveBeenCalledWith(
      'synthetic-password',
      user.passwordHash,
    );
    expect(payload?.sub).toBe(user.id);
    expect(payload?.workspaceId).toBe(user.workspaceId);
    expect(payload?.role).toBe(UserRole.Member);
    expect(payload?.tokenVersion).toBe(user.tokenVersion);
    expect(payload?.amr).toBe('password');
    expect(typeof payload?.authTime).toBe('number');
    expect(typeof payload?.vaultUnlockGrant).toBe('string');
  });
});
