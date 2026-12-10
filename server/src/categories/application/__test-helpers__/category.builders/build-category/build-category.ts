import { Category } from '@budget/domain';
import { WORKSPACE_A } from '@categories/application/__test-helpers__/category.builders/workspace-a';

export const buildCategory = (
  overrides: Partial<{
    readonly id: string;
    readonly workspaceId: string;
    readonly name: string;
  }> = {},
): Category =>
  new Category(
    overrides.id ?? 'cat-1',
    overrides.workspaceId ?? WORKSPACE_A,
    overrides.name ?? 'Groceries',
    new Date('2025-01-01'),
  );
