import { Injectable } from '@nestjs/common';
import { Category } from '@budget/domain';
import { CategoryRepository } from '@categories/application/ports/category.repository';

@Injectable()
export class InMemoryCategoryRepository implements CategoryRepository {
  private readonly store = new Map<string, Category>();

  async save(category: Category): Promise<Category> {
    this.store.set(category.id, category);
    return category;
  }

  async findByWorkspaceId(workspaceId: string): Promise<readonly Category[]> {
    return [...this.store.values()].filter(
      (c) => c.workspaceId === workspaceId,
    );
  }

  async findById(id: string): Promise<Category | undefined> {
    return this.store.get(id);
  }

  async findByIds(ids: readonly string[]): Promise<readonly Category[]> {
    return ids
      .map((id) => this.store.get(id))
      .filter((c): c is Category => c !== undefined);
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }
}
