import { Category } from '@budget/domain';
import { categories } from '@shared/infrastructure/database/schema';

export const mapCategoryRowToDomain = (
  row: typeof categories.$inferSelect | undefined,
): Category | undefined => {
  if (!row) {
    return undefined;
  }

  return new Category(
    row.id,
    row.workspaceId,
    row.name,
    row.createdAt,
    row.color ?? undefined,
    row.icon ?? undefined,
  );
};
