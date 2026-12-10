import { Category } from '@budget/domain';
import { InMemoryCategoryRepository } from '@categories/infrastructure/in-memory-category.repository';

describe('InMemoryCategoryRepository', () => {
  it('stores categories and finds them by workspace and id', async () => {
    const repository = new InMemoryCategoryRepository();
    const category = new Category(
      'category-1',
      'workspace-1',
      'Groceries',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    const otherWorkspaceCategory = new Category(
      'category-2',
      'workspace-2',
      'Travel',
      new Date('2025-02-01T00:00:00.000Z'),
    );

    await expect(repository.save(category)).resolves.toBe(category);
    await repository.save(otherWorkspaceCategory);

    await expect(repository.findByWorkspaceId('workspace-1')).resolves.toEqual([
      category,
    ]);
    await expect(repository.findById('category-1')).resolves.toBe(category);
    await expect(repository.findById('missing')).resolves.toBeUndefined();
  });

  it('finds requested ids in request order and skips missing ids', async () => {
    const repository = new InMemoryCategoryRepository();
    const first = new Category(
      'category-1',
      'workspace-1',
      'Groceries',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    const second = new Category(
      'category-2',
      'workspace-1',
      'Travel',
      new Date('2025-02-01T00:00:00.000Z'),
    );
    await repository.save(first);
    await repository.save(second);

    await expect(
      repository.findByIds(['category-2', 'missing', 'category-1']),
    ).resolves.toEqual([second, first]);
    await expect(repository.findByIds([])).resolves.toEqual([]);
  });

  it('deletes a category by id', async () => {
    const repository = new InMemoryCategoryRepository();
    const category = new Category(
      'category-1',
      'workspace-1',
      'Groceries',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    await repository.save(category);

    await repository.delete('category-1');

    await expect(repository.findById('category-1')).resolves.toBeUndefined();
  });
});
