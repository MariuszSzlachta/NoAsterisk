import { repo } from '@transactions/application/__test-helpers__/get-transaction-by-id-handler-fixture/repository';

describe('get-transaction-by-id repository fixture', () => {
  it('provides mocked implementations for every transaction repository operation', () => {
    expect(Object.keys(repo)).toEqual([
      'save',
      'saveMany',
      'findById',
      'findUncategorized',
      'findPaged',
      'existsByCategoryId',
      'delete',
    ]);
    expect(Object.values(repo).every(jest.isMockFunction)).toBe(true);
  });
});
