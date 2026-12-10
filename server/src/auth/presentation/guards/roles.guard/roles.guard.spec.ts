import { ForbiddenException } from '@nestjs/common';
import { guardFixtures } from '@auth/presentation/guards/guards-test-context/guard-fixtures/shared-fixtures';
import { createMockContext } from '@auth/presentation/guards/guards-test-context/mock-context';

beforeEach(() => {
  jest.resetAllMocks();
});

describe('RolesGuard', () => {
  it('passes when no roles required', () => {
    guardFixtures.reflector.getAllAndOverride.mockReturnValue(undefined);
    const ctx = createMockContext(
      {},
      { userId: 'u1', workspaceId: 'ws-1', role: 'Member' },
    );
    expect(guardFixtures.rolesGuard.canActivate(ctx)).toBe(true);
  });

  it('passes when user has required role', () => {
    guardFixtures.reflector.getAllAndOverride.mockReturnValue(['Superuser']);
    const ctx = createMockContext(
      {},
      {
        userId: 'u1',
        workspaceId: 'ws-1',
        role: 'Superuser',
      },
    );
    expect(guardFixtures.rolesGuard.canActivate(ctx)).toBe(true);
  });

  it('throws ForbiddenException when user lacks role', () => {
    guardFixtures.reflector.getAllAndOverride.mockReturnValue(['Superuser']);
    const ctx = createMockContext(
      {},
      {
        userId: 'u1',
        workspaceId: 'ws-1',
        role: 'Member',
      },
    );
    expect(() => guardFixtures.rolesGuard.canActivate(ctx)).toThrow(
      ForbiddenException,
    );
  });
});
