import { buildMockRepo } from '@categories/application/__test-helpers__/category.builders/build-mock-repo';

describe('buildMockRepo', () => {
  it('returns independent repository method mocks', async () => {
    const firstRepo = buildMockRepo();
    const secondRepo = buildMockRepo();

    await firstRepo.findById('cat-1');

    expect(firstRepo.findById).toHaveBeenCalledWith('cat-1');
    expect(secondRepo.findById).not.toHaveBeenCalled();
    expect(firstRepo.save).not.toHaveBeenCalled();
  });
});
