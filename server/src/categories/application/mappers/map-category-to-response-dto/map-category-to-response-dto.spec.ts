import { Category } from '@budget/domain';
import { mapCategoryToResponseDto } from '@categories/application/mappers/map-category-to-response-dto';

describe('mapCategoryToResponseDto', () => {
  it('projects only response fields and serializes the creation date as ISO', () => {
    const category = new Category(
      'category-1',
      'workspace-1',
      'Groceries',
      new Date('2025-03-04T05:06:07.000Z'),
      '#16a34a',
      'shopping-basket',
    );

    expect(mapCategoryToResponseDto(category)).toEqual({
      id: 'category-1',
      name: 'Groceries',
      createdAt: '2025-03-04T05:06:07.000Z',
    });
  });
});
