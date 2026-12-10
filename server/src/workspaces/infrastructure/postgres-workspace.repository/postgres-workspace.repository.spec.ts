import { Test } from '@nestjs/testing';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { workspaces } from '@shared/infrastructure/database/schema';
import { Workspace } from '@workspaces/domain/workspace.entity';
import { PostgresWorkspaceRepository } from '@workspaces/infrastructure/postgres-workspace.repository';

describe('PostgresWorkspaceRepository', () => {
  it('maps lookup results and preserves save/delete query operations', async () => {
    const createdAt = new Date('2025-03-04T05:06:07.000Z');
    const selectWhere = jest
      .fn()
      .mockResolvedValueOnce([
        { id: 'workspace-1', name: 'Personal', createdAt },
      ])
      .mockResolvedValueOnce([]);
    const from = jest.fn(() => ({ where: selectWhere }));
    const select = jest.fn(() => ({ from }));
    const onConflictDoUpdate = jest.fn().mockResolvedValue(undefined);
    const values = jest.fn(() => ({ onConflictDoUpdate }));
    const insert = jest.fn(() => ({ values }));
    const deleteWhere = jest.fn().mockResolvedValue(undefined);
    const deleteQuery = jest.fn(() => ({ where: deleteWhere }));
    const module = await Test.createTestingModule({
      providers: [
        PostgresWorkspaceRepository,
        {
          provide: DRIZZLE,
          useValue: { select, insert, delete: deleteQuery },
        },
      ],
    }).compile();
    const repository = module.get(PostgresWorkspaceRepository);

    const found = await repository.findById('workspace-1');
    expect(found).toEqual(new Workspace('workspace-1', 'Personal', createdAt));
    expect(await repository.findById('missing')).toBeUndefined();
    expect(select).toHaveBeenCalledTimes(2);
    expect(from).toHaveBeenNthCalledWith(1, workspaces);

    const workspace = new Workspace('workspace-1', 'Household', createdAt);
    await expect(repository.save(workspace)).resolves.toBe(workspace);
    expect(insert).toHaveBeenCalledWith(workspaces);
    expect(values).toHaveBeenCalledWith({
      id: workspace.id,
      name: workspace.name,
      createdAt: workspace.createdAt,
    });
    expect(onConflictDoUpdate).toHaveBeenCalledWith({
      target: workspaces.id,
      set: { name: workspace.name },
    });

    await repository.delete('workspace-1');
    expect(deleteQuery).toHaveBeenCalledWith(workspaces);
    expect(deleteWhere).toHaveBeenCalledTimes(1);
    await module.close();
  });
});
