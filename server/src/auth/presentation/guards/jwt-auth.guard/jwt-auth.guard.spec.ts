import { UnauthorizedException } from '@nestjs/common';
import { guardFixtures } from '@auth/presentation/guards/guards-test-context/guard-fixtures/shared-fixtures';
import { createMockContext } from '@auth/presentation/guards/guards-test-context/mock-context';
import type { CurrentUserPayload } from '@shared/auth/current-user';

beforeEach(() => {
  jest.resetAllMocks();
});

describe('JwtAuthGuard', () => {
  it('passes and sets current user for valid token', async () => {
    guardFixtures.token.verify.mockReturnValue({
      sub: 'user-1',
      workspaceId: 'ws-1',
      role: 'Member',
      tokenVersion: 0,
    });
    guardFixtures.userRepository.findById.mockResolvedValue(guardFixtures.user);
    const ctx = createMockContext({ authorization: 'Bearer valid-token' });

    await expect(guardFixtures.jwtAuthGuard.canActivate(ctx)).resolves.toBe(
      true,
    );

    const req = ctx
      .switchToHttp()
      .getRequest<{ readonly user?: CurrentUserPayload }>();
    expect(req.user).toEqual({
      userId: 'user-1',
      workspaceId: 'ws-1',
      role: 'Member',
    });
  });

  it('throws for missing Authorization header', async () => {
    const ctx = createMockContext({});
    await expect(guardFixtures.jwtAuthGuard.canActivate(ctx)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('throws for invalid token', async () => {
    guardFixtures.token.verify.mockReturnValue(undefined);
    const ctx = createMockContext({ authorization: 'Bearer bad-token' });
    await expect(guardFixtures.jwtAuthGuard.canActivate(ctx)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects a token without a revocation version', async () => {
    guardFixtures.token.verify.mockReturnValue({
      sub: 'user-1',
      workspaceId: 'ws-1',
      role: 'Member',
    });
    const ctx = createMockContext({ authorization: 'Bearer legacy-token' });

    await expect(guardFixtures.jwtAuthGuard.canActivate(ctx)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(guardFixtures.userRepository.findById).not.toHaveBeenCalled();
  });

  it('rejects a token when the account no longer exists', async () => {
    guardFixtures.token.verify.mockReturnValue({
      sub: 'deleted-user',
      workspaceId: 'ws-1',
      role: 'Member',
      tokenVersion: 0,
    });
    guardFixtures.userRepository.findById.mockResolvedValue(undefined);
    const ctx = createMockContext({ authorization: 'Bearer deleted-token' });

    await expect(guardFixtures.jwtAuthGuard.canActivate(ctx)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects a revoked token after logout or password change', async () => {
    guardFixtures.token.verify.mockReturnValue({
      sub: 'user-1',
      workspaceId: 'ws-1',
      role: 'Member',
      tokenVersion: 0,
    });
    guardFixtures.userRepository.findById.mockResolvedValue(
      guardFixtures.user.incrementTokenVersion(),
    );
    const ctx = createMockContext({ authorization: 'Bearer revoked-token' });

    await expect(guardFixtures.jwtAuthGuard.canActivate(ctx)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('skips auth for @Public() endpoints', async () => {
    guardFixtures.reflector.getAllAndOverride.mockReturnValue(true);
    const ctx = createMockContext({});
    await expect(guardFixtures.jwtAuthGuard.canActivate(ctx)).resolves.toBe(
      true,
    );
  });
});
