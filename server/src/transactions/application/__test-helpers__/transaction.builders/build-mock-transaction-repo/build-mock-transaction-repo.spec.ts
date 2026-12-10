import { buildMockTransactionRepo } from '@transactions/application/__test-helpers__/transaction.builders/build-mock-transaction-repo';

describe('buildMockTransactionRepo', () => {
  it('creates a mock for every transaction repository operation', () => {
    const repository = buildMockTransactionRepo();

    expect(Object.keys(repository)).toEqual([
      'save',
      'saveMany',
      'findById',
      'findUncategorized',
      'findPaged',
      'existsByCategoryId',
      'delete',
    ]);
    expect(Object.values(repository).every(jest.isMockFunction)).toBe(true);
  });
});
