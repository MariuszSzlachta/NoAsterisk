import { Category } from '@budget/domain';
import { categories } from '@shared/infrastructure/database/schema';
import { mapCategoryRowToDomain } from '@categories/infrastructure/map-category-row';

describe('mapCategoryRowToDomain', () => {
  it('maps persisted category fields and converts nullable values to undefined', () => {
    const createdAt = new Date('2025-01-01T00:00:00.000Z');
    const row = {
      id: 'category-1',
      workspaceId: 'workspace-1',
      name: 'Groceries',
      color: null,
      icon: null,
      createdAt,
    } satisfies typeof categories.$inferSelect;

    expect(mapCategoryRowToDomain(row)).toEqual(
      new Category('category-1', 'workspace-1', 'Groceries', createdAt),
    );
  });

  it('preserves non-null color and icon values', () => {
    const createdAt = new Date('2025-01-01T00:00:00.000Z');
    const row = {
      id: 'category-1',
      workspaceId: 'workspace-1',
      name: 'Groceries',
      color: '#123456',
      icon: 'basket',
      createdAt,
    } satisfies typeof categories.$inferSelect;

    expect(mapCategoryRowToDomain(row)).toEqual(
      new Category(
        'category-1',
        'workspace-1',
        'Groceries',
        createdAt,
        '#123456',
        'basket',
      ),
    );
  });

  it('returns undefined when no row exists', () => {
    expect(mapCategoryRowToDomain(undefined)).toBeUndefined();
  });
});
