import { Test } from '@nestjs/testing';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { PostgresAccountDeletionRepository } from '@user-settings/infrastructure/postgres-account-deletion';
import {
  inviteCodes,
  permissions,
  users,
  vaults,
  workspaces,
} from '@shared/infrastructure/database/schema';

describe('PostgresAccountDeletionRepository', () => {
  const createRepository = async (
    database: object,
  ): Promise<PostgresAccountDeletionRepository> => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostgresAccountDeletionRepository,
        { provide: DRIZZLE, useValue: database },
      ],
    }).compile();
    return moduleRef.get(PostgresAccountDeletionRepository);
  };

  const createTransaction = (
    workspaceUsers: ReadonlyArray<{ readonly id: string }>,
  ): Readonly<{
    database: object;
    transaction: {
      readonly select: object;
      readonly update: object;
      readonly delete: object;
    };
    set: object;
    deleteWhere: object;
  }> => {
    const selectWhere = jest.fn().mockResolvedValue(workspaceUsers);
    const from = jest.fn().mockReturnValue({ where: selectWhere });
    const select = jest.fn().mockReturnValue({ from });
    const updateWhere = jest.fn().mockResolvedValue(undefined);
    const set = jest.fn().mockReturnValue({ where: updateWhere });
    const update = jest.fn().mockReturnValue({ set });
    const deleteWhere = jest.fn().mockResolvedValue(undefined);
    const deleteQuery = jest.fn().mockReturnValue({ where: deleteWhere });
    const transaction = { select, update, delete: deleteQuery };
    const database = {
      transaction: jest.fn(
        (operation: (tx: typeof transaction) => Promise<void>) =>
          operation(transaction),
      ),
    };
    return { database, transaction, set, deleteWhere };
  };

  it('clears invite references, removes owned rows, and deletes the sole-user workspace in order', async () => {
    const fixtures = createTransaction([{ id: 'user-a' }]);
    const repository = await createRepository(fixtures.database);

    await repository.deleteUserOwnedData('user-a', 'workspace-a');

    expect(fixtures.transaction.select).toHaveBeenCalledWith({ id: users.id });
    expect(fixtures.transaction.update).toHaveBeenCalledWith(inviteCodes);
    expect(fixtures.set).toHaveBeenCalledWith({ usedBy: null, usedAt: null });
    expect(fixtures.transaction.delete).toHaveBeenNthCalledWith(1, inviteCodes);
    expect(fixtures.transaction.delete).toHaveBeenNthCalledWith(2, permissions);
    expect(fixtures.transaction.delete).toHaveBeenNthCalledWith(3, vaults);
    expect(fixtures.transaction.delete).toHaveBeenNthCalledWith(4, users);
    expect(fixtures.transaction.delete).toHaveBeenNthCalledWith(5, workspaces);
    expect(fixtures.deleteWhere).toHaveBeenCalledTimes(5);
  });

  it('preserves the workspace vault and workspace when another user remains', async () => {
    const fixtures = createTransaction([{ id: 'user-a' }, { id: 'user-b' }]);
    const repository = await createRepository(fixtures.database);

    await repository.deleteUserOwnedData('user-a', 'workspace-a');

    expect(fixtures.transaction.delete).toHaveBeenNthCalledWith(1, inviteCodes);
    expect(fixtures.transaction.delete).toHaveBeenNthCalledWith(2, permissions);
    expect(fixtures.transaction.delete).toHaveBeenNthCalledWith(3, users);
    expect(fixtures.transaction.delete).toHaveBeenCalledTimes(3);
  });
});
