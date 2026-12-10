import type { InMemoryAccountDeletionDependencies } from '@user-settings/application/ports/in-memory-account-deletion.dependencies';

export const createInMemoryAccountDeletionDependencies = (
  users: ReadonlyArray<{ readonly id: string; readonly workspaceId: string }>,
): InMemoryAccountDeletionDependencies => ({
  findWorkspaceUsers: jest.fn().mockResolvedValue(users),
  deleteUser: jest.fn().mockResolvedValue(undefined),
  deletePermissions: jest.fn().mockResolvedValue(undefined),
  deleteInviteReferences: jest.fn().mockResolvedValue(undefined),
  deleteVault: jest.fn().mockResolvedValue(undefined),
  deleteWorkspace: jest.fn().mockResolvedValue(undefined),
});
