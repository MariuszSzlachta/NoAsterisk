import type { Category } from '@budget/domain';

export interface CategoryRepository {
  save(category: Category): Promise<Category>;
  findByWorkspaceId(workspaceId: string): Promise<readonly Category[]>;
  findById(id: string): Promise<Category | undefined>;
  findByIds(ids: readonly string[]): Promise<readonly Category[]>;
  delete(id: string): Promise<void>;
}
