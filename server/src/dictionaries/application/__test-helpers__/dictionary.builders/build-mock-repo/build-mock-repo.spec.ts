import { buildMockRepo } from '@dictionaries/application/__test-helpers__/dictionary.builders/build-mock-repo';

describe('buildMockRepo', () => {
  it('provides a mock for every dictionary repository operation', () => {
    const repository = buildMockRepo();

    expect(Object.keys(repository)).toEqual([
      'findByType',
      'findAll',
      'findById',
      'save',
      'saveBatch',
      'delete',
      'existsByTypeAndValue',
    ]);
    expect(Object.values(repository).every(jest.isMockFunction)).toBe(true);
  });
});
