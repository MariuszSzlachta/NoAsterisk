import { ForbiddenException } from '@nestjs/common';
import { guardFixtures } from '@auth/presentation/guards/guards-test-context/guard-fixtures/shared-fixtures';
import { createMockContext } from '@auth/presentation/guards/guards-test-context/mock-context';

beforeEach(() => {
  jest.resetAllMocks();
});

describe('PermissionGuard', () => {
  it('returns true when no @RequirePermission metadata is present', async () => {
    guardFixtures.reflector.getAllAndOverride.mockReturnValue(undefined);
    const ctx = createMockContext(
      {},
      { userId: 'u1', workspaceId: 'ws-1', role: 'Member' },
    );

    await expect(guardFixtures.permissionGuard.canActivate(ctx)).resolves.toBe(
      true,
    );
    expect(
      guardFixtures.permissionRepository.hasPermission,
    ).not.toHaveBeenCalled();
  });

  it('returns true when user has required permission', async () => {
    guardFixtures.reflector.getAllAndOverride.mockReturnValue({
      resourceType: 'workspace',
      action: 'write',
    });
    guardFixtures.permissionRepository.hasPermission.mockResolvedValue(true);

    const ctx = createMockContext(
      {},
      {
        userId: 'u1',
        workspaceId: 'ws-1',
        role: 'Member',
      },
    );

    await expect(guardFixtures.permissionGuard.canActivate(ctx)).resolves.toBe(
      true,
    );
    expect(
      guardFixtures.permissionRepository.hasPermission,
    ).toHaveBeenCalledWith('u1', 'workspace', 'ws-1', 'write');
  });

  it('throws ForbiddenException when user lacks required permission', async () => {
    guardFixtures.reflector.getAllAndOverride.mockReturnValue({
      resourceType: 'workspace',
      action: 'admin',
    });
    guardFixtures.permissionRepository.hasPermission.mockResolvedValue(false);

    const ctx = createMockContext(
      {},
      {
        userId: 'u1',
        workspaceId: 'ws-1',
        role: 'Member',
      },
    );

    await expect(
      guardFixtures.permissionGuard.canActivate(ctx),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when no user on request', async () => {
    guardFixtures.reflector.getAllAndOverride.mockReturnValue({
      resourceType: 'workspace',
      action: 'read',
    });

    const ctx = createMockContext({});

    await expect(
      guardFixtures.permissionGuard.canActivate(ctx),
    ).rejects.toThrow(ForbiddenException);
    expect(
      guardFixtures.permissionRepository.hasPermission,
    ).not.toHaveBeenCalled();
  });

  it('throws ForbiddenException for non-workspace resource types', async () => {
    guardFixtures.reflector.getAllAndOverride.mockReturnValue({
      resourceType: 'sub_budget',
      action: 'read',
    });

    const ctx = createMockContext(
      {},
      {
        userId: 'u1',
        workspaceId: 'ws-1',
        role: 'Member',
      },
    );

    await expect(
      guardFixtures.permissionGuard.canActivate(ctx),
    ).rejects.toThrow(ForbiddenException);
    expect(
      guardFixtures.permissionRepository.hasPermission,
    ).not.toHaveBeenCalled();
  });
});
