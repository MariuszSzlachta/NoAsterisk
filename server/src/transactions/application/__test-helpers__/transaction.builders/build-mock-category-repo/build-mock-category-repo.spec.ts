import { buildMockCategoryRepo } from '@transactions/application/__test-helpers__/transaction.builders/build-mock-category-repo';

describe('buildMockCategoryRepo', () => {
  it('creates a mock for every category repository operation', () => {
    const repository = buildMockCategoryRepo();

    expect(Object.keys(repository)).toEqual([
      'save',
      'findByWorkspaceId',
      'findById',
      'findByIds',
      'delete',
    ]);
    expect(Object.values(repository).every(jest.isMockFunction)).toBe(true);
  });
});
