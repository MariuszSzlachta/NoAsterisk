import type { Category } from '@budget/domain';
import type { CategoryResponseDto } from '@categories/application/dto/category-response';

export const mapCategoryToResponseDto = (
  category: Category,
): CategoryResponseDto => ({
  id: category.id,
  name: category.name,
  createdAt: category.createdAt.toISOString(),
});
