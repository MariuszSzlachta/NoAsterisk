import { AdminDeleteUserHandler } from '@user-settings/application/commands/admin-delete-user';
import type { UserRepository } from '@auth/domain/ports/user.repository';
import type { PermissionRepository } from '@auth/domain/ports/permission.repository';
import type { VaultRepository } from '@user-settings/domain/ports/vault-repository';
import { UserRole } from '@auth/domain/user-role.enum';
import { buildUser } from '@user-settings/application/commands/test-fixtures/build-user';

describe('AdminDeleteUserHandler', () => {
  const userRepo: jest.Mocked<UserRepository> = {
    save: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
    existsByEmail: jest.fn(),
    delete: jest.fn(),
  };
  const permissionRepo: jest.Mocked<PermissionRepository> = {
    save: jest.fn(),
    findByUserAndResource: jest.fn(),
    hasPermission: jest.fn(),
    deleteByUserId: jest.fn(),
  };
  const vaultRepo: jest.Mocked<VaultRepository> = {
    findByWorkspaceId: jest.fn(),
    saveIfRevisionMatches: jest.fn(),
    deleteByWorkspaceId: jest.fn(),
  };
  const handler = new AdminDeleteUserHandler(
    userRepo,
    permissionRepo,
    vaultRepo,
  );

  beforeEach(() => jest.resetAllMocks());

  it('deletes vault, permissions, and user', async () => {
    userRepo.findById.mockResolvedValue(buildUser());

    await handler.execute({ targetUserId: 'user-1', requesterId: 'admin-1' });

    expect(vaultRepo.deleteByWorkspaceId).toHaveBeenCalledWith('ws-1');
    expect(permissionRepo.deleteByUserId).toHaveBeenCalledWith('user-1');
    expect(userRepo.delete).toHaveBeenCalledWith('user-1');
  });

  it('throws when deleting self', async () => {
    await expect(
      handler.execute({ targetUserId: 'admin-1', requesterId: 'admin-1' }),
    ).rejects.toThrow('Cannot delete your own account');
  });

  it('throws when user not found', async () => {
    userRepo.findById.mockResolvedValue(undefined);

    await expect(
      handler.execute({ targetUserId: 'missing', requesterId: 'admin-1' }),
    ).rejects.toThrow('User not found');
  });

  it('throws when trying to delete a Superuser', async () => {
    userRepo.findById.mockResolvedValue(
      buildUser({ role: UserRole.Superuser }),
    );

    await expect(
      handler.execute({ targetUserId: 'su-1', requesterId: 'admin-1' }),
    ).rejects.toThrow('Cannot delete a Superuser');
  });
});
