import { Permission } from '@auth/domain/permission';
import { InMemoryPermissionRepository } from '@auth/infrastructure/in-memory-permission.repository';

describe('InMemoryPermissionRepository', () => {
  it('finds a permission only for its user and resource', async () => {
    const repository = new InMemoryPermissionRepository();
    const workspacePermission = Permission.create({
      userId: 'user-1',
      resourceType: 'workspace',
      resourceId: 'workspace-1',
      actions: ['read'],
    });
    const accountPermission = Permission.create({
      userId: 'user-1',
      resourceType: 'account',
      resourceId: 'account-1',
      actions: ['write'],
    });
    await repository.save(workspacePermission);
    await repository.save(accountPermission);

    await expect(
      repository.findByUserAndResource('user-1', 'workspace', 'workspace-1'),
    ).resolves.toBe(workspacePermission);
    await expect(
      repository.findByUserAndResource('user-2', 'workspace', 'workspace-1'),
    ).resolves.toBeUndefined();
    await expect(
      repository.findByUserAndResource('user-1', 'workspace', 'workspace-2'),
    ).resolves.toBeUndefined();
  });

  it('checks assigned actions and returns false for missing permissions', async () => {
    const repository = new InMemoryPermissionRepository();
    await repository.save(
      Permission.create({
        userId: 'user-1',
        resourceType: 'workspace',
        resourceId: 'workspace-1',
        actions: ['read'],
      }),
    );

    await expect(
      repository.hasPermission('user-1', 'workspace', 'workspace-1', 'read'),
    ).resolves.toBe(true);
    await expect(
      repository.hasPermission('user-1', 'workspace', 'workspace-1', 'write'),
    ).resolves.toBe(false);
    await expect(
      repository.hasPermission('user-1', 'workspace', 'workspace-2', 'read'),
    ).resolves.toBe(false);
  });

  it('deletes every permission for one user while retaining other users', async () => {
    const repository = new InMemoryPermissionRepository();
    const firstPermission = Permission.create({
      userId: 'user-1',
      resourceType: 'workspace',
      resourceId: 'workspace-1',
      actions: ['read'],
    });
    const secondPermission = Permission.create({
      userId: 'user-1',
      resourceType: 'account',
      resourceId: 'account-1',
      actions: ['write'],
    });
    const otherUserPermission = Permission.create({
      userId: 'user-2',
      resourceType: 'workspace',
      resourceId: 'workspace-1',
      actions: ['admin'],
    });
    await repository.save(firstPermission);
    await repository.save(secondPermission);
    await repository.save(otherUserPermission);

    await repository.deleteByUserId('user-1');

    await expect(
      repository.findByUserAndResource('user-1', 'workspace', 'workspace-1'),
    ).resolves.toBeUndefined();
    await expect(
      repository.findByUserAndResource('user-1', 'account', 'account-1'),
    ).resolves.toBeUndefined();
    await expect(
      repository.findByUserAndResource('user-2', 'workspace', 'workspace-1'),
    ).resolves.toBe(otherUserPermission);
  });
});
