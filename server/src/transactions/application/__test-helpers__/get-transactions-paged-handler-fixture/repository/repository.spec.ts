import { repo } from '@transactions/application/__test-helpers__/get-transactions-paged-handler-fixture/repository';

describe('get-transactions-paged repository fixture', () => {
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
