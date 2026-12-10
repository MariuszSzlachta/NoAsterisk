import { createInMemoryAccountDeletionDependencies } from '@user-settings/infrastructure/in-memory-account-deletion/create-in-memory-account-deletion-dependencies';

describe('createInMemoryAccountDeletionDependencies', () => {
  it('provides resolved deletion operations and returns the supplied workspace users', async (): Promise<void> => {
    const users = [{ id: 'user-1', workspaceId: 'workspace-1' }];
    const dependencies = createInMemoryAccountDeletionDependencies(users);

    await expect(dependencies.findWorkspaceUsers()).resolves.toEqual(users);
    await expect(dependencies.deleteUser('user-1')).resolves.toBeUndefined();
    await expect(
      dependencies.deletePermissions('user-1'),
    ).resolves.toBeUndefined();
    await expect(
      dependencies.deleteInviteReferences('user-1'),
    ).resolves.toBeUndefined();
    await expect(
      dependencies.deleteVault('workspace-1'),
    ).resolves.toBeUndefined();
    await expect(
      dependencies.deleteWorkspace('workspace-1'),
    ).resolves.toBeUndefined();
  });
});
