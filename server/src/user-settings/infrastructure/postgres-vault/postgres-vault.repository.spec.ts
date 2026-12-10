import { Test } from '@nestjs/testing';
import { Vault } from '@user-settings/domain/vault';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { PostgresVaultRepository } from '@user-settings/infrastructure/postgres-vault';
import { vaults } from '@shared/infrastructure/database/schema';

describe('PostgresVaultRepository', () => {
  const createVault = (
    workspaceId: string,
    encryptedBlob: string,
    revision = 1,
  ): Vault =>
    new Vault(
      `vault-${workspaceId}`,
      workspaceId,
      encryptedBlob,
      `hash-${encryptedBlob}`,
      Buffer.byteLength(encryptedBlob, 'utf8'),
      revision,
      new Date('2026-09-10T00:00:00.000Z'),
      new Date('2026-09-10T00:00:00.000Z'),
    );

  const createRepository = async (
    database: object,
  ): Promise<PostgresVaultRepository> => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostgresVaultRepository,
        { provide: DRIZZLE, useValue: database },
      ],
    }).compile();
    return moduleRef.get(PostgresVaultRepository);
  };

  it('maps a workspace row to a vault and returns undefined when no row exists', async () => {
    const row = {
      id: 'vault-a',
      workspaceId: 'workspace-a',
      encryptedBlob: 'opaque-a',
      contentHash: 'hash-opaque-a',
      byteSize: 8,
      revision: 3,
      createdAt: new Date('2026-09-10T00:00:00.000Z'),
      updatedAt: new Date('2026-09-11T00:00:00.000Z'),
    };
    const where = jest.fn().mockResolvedValue([row]);
    const from = jest.fn().mockReturnValue({ where });
    const select = jest.fn().mockReturnValue({ from });
    const repository = await createRepository({ select });

    await expect(repository.findByWorkspaceId('workspace-a')).resolves.toEqual(
      new Vault(
        row.id,
        row.workspaceId,
        row.encryptedBlob,
        row.contentHash,
        row.byteSize,
        row.revision,
        row.createdAt,
        row.updatedAt,
      ),
    );
    expect(from).toHaveBeenCalledWith(vaults);

    where.mockResolvedValueOnce([]);
    await expect(
      repository.findByWorkspaceId('workspace-missing'),
    ).resolves.toBeUndefined();
  });

  it('returns the requested vault after an insert succeeds', async () => {
    const vault = createVault('workspace-a', 'opaque-a');
    const returning = jest.fn().mockResolvedValue([{ id: vault.id }]);
    const onConflictDoNothing = jest.fn().mockReturnValue({ returning });
    const values = jest.fn().mockReturnValue({ onConflictDoNothing });
    const insert = jest.fn().mockReturnValue({ values });
    const repository = await createRepository({ insert });

    await expect(repository.saveIfRevisionMatches(vault, 0)).resolves.toEqual({
      status: 'saved',
      vault,
    });
    expect(onConflictDoNothing).toHaveBeenCalledWith({
      target: vaults.workspaceId,
    });
  });

  it('updates at the matching revision and returns the requested vault', async () => {
    const vault = createVault('workspace-a', 'opaque-b', 2);
    const insertedReturning = jest.fn().mockResolvedValue([]);
    const onConflictDoNothing = jest
      .fn()
      .mockReturnValue({ returning: insertedReturning });
    const values = jest.fn().mockReturnValue({ onConflictDoNothing });
    const insert = jest.fn().mockReturnValue({ values });
    const updatedReturning = jest.fn().mockResolvedValue([{ id: vault.id }]);
    const where = jest.fn().mockReturnValue({ returning: updatedReturning });
    const set = jest.fn().mockReturnValue({ where });
    const update = jest.fn().mockReturnValue({ set });
    const repository = await createRepository({ insert, update });

    await expect(repository.saveIfRevisionMatches(vault, 1)).resolves.toEqual({
      status: 'saved',
      vault,
    });
    expect(where).toHaveBeenCalledTimes(1);
  });

  it('returns the persisted vault for an identical retry and reports a conflict otherwise', async () => {
    const candidate = createVault('workspace-a', 'opaque-same', 4);
    const persisted = createVault('workspace-a', 'opaque-same', 3);
    const insertedReturning = jest.fn().mockResolvedValue([]);
    const onConflictDoNothing = jest
      .fn()
      .mockReturnValue({ returning: insertedReturning });
    const values = jest.fn().mockReturnValue({ onConflictDoNothing });
    const insert = jest.fn().mockReturnValue({ values });
    const updatedReturning = jest.fn().mockResolvedValue([]);
    const updateWhere = jest
      .fn()
      .mockReturnValue({ returning: updatedReturning });
    const set = jest.fn().mockReturnValue({ where: updateWhere });
    const update = jest.fn().mockReturnValue({ set });
    const selectWhere = jest.fn().mockResolvedValue([
      {
        id: persisted.id,
        workspaceId: persisted.workspaceId,
        encryptedBlob: persisted.encryptedBlob,
        contentHash: persisted.contentHash,
        byteSize: persisted.byteSize,
        revision: persisted.revision,
        createdAt: persisted.createdAt,
        updatedAt: persisted.updatedAt,
      },
    ]);
    const from = jest.fn().mockReturnValue({ where: selectWhere });
    const select = jest.fn().mockReturnValue({ from });
    const repository = await createRepository({ insert, update, select });

    await expect(
      repository.saveIfRevisionMatches(candidate, 3),
    ).resolves.toEqual({
      status: 'saved',
      vault: persisted,
    });

    selectWhere.mockResolvedValueOnce([]);
    await expect(
      repository.saveIfRevisionMatches(candidate, 3),
    ).resolves.toEqual({
      status: 'conflict',
    });
  });

  it('deletes only the requested workspace vaults', async () => {
    const where = jest.fn().mockResolvedValue(undefined);
    const deleteQuery = jest.fn().mockReturnValue({ where });
    const repository = await createRepository({ delete: deleteQuery });

    await expect(
      repository.deleteByWorkspaceId('workspace-a'),
    ).resolves.toBeUndefined();
    expect(deleteQuery).toHaveBeenCalledWith(vaults);
    expect(where).toHaveBeenCalledTimes(1);
  });
});
