import { InMemoryWorkspaceRepository } from '@workspaces/infrastructure/in-memory-workspace';
import { Workspace } from '@workspaces/domain/workspace.entity';

describe('InMemoryWorkspaceRepository', () => {
  it('stores and returns workspace snapshots without exposing mutable dates', async () => {
    const repository = new InMemoryWorkspaceRepository();
    const createdAt = new Date('2025-03-04T05:06:07.000Z');
    const workspace = new Workspace('workspace-1', 'Personal', createdAt);

    await expect(repository.save(workspace)).resolves.toBe(workspace);
    createdAt.setUTCFullYear(2030);

    const firstRead = await repository.findById('workspace-1');
    expect(firstRead?.createdAt.toISOString()).toBe('2025-03-04T05:06:07.000Z');

    firstRead?.createdAt.setUTCFullYear(2040);

    const secondRead = await repository.findById('workspace-1');
    expect(secondRead?.createdAt.toISOString()).toBe(
      '2025-03-04T05:06:07.000Z',
    );
  });

  it('updates an existing workspace name without changing its creation date', async () => {
    const repository = new InMemoryWorkspaceRepository();
    const originalWorkspace = new Workspace(
      'workspace-1',
      'Personal',
      new Date('2025-03-04T05:06:07.000Z'),
    );
    const updatedWorkspace = new Workspace(
      'workspace-1',
      'Household',
      new Date('2030-01-01T00:00:00.000Z'),
    );

    await repository.save(originalWorkspace);
    await repository.save(updatedWorkspace);

    const persistedWorkspace = await repository.findById('workspace-1');
    expect(persistedWorkspace?.name).toBe('Household');
    expect(persistedWorkspace?.createdAt.toISOString()).toBe(
      '2025-03-04T05:06:07.000Z',
    );
  });

  it('returns undefined when a workspace does not exist', async () => {
    const repository = new InMemoryWorkspaceRepository();

    await expect(repository.findById('missing')).resolves.toBeUndefined();
  });

  it('removes a saved workspace by id', async () => {
    const repository = new InMemoryWorkspaceRepository();
    const workspace = new Workspace(
      'workspace-1',
      'Personal',
      new Date('2025-03-04T05:06:07.000Z'),
    );
    await repository.save(workspace);

    await repository.delete('workspace-1');

    await expect(repository.findById('workspace-1')).resolves.toBeUndefined();
  });
});
