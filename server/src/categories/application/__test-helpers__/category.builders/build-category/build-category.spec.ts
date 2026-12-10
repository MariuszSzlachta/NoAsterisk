import { Category } from '@budget/domain';
import { buildCategory } from '@categories/application/__test-helpers__/category.builders/build-category';
import { WORKSPACE_A } from '@categories/application/__test-helpers__/category.builders/workspace-a';

describe('buildCategory', () => {
  it('uses the deterministic defaults for an uncustomized fixture', () => {
    expect(buildCategory()).toEqual(
      new Category('cat-1', WORKSPACE_A, 'Groceries', new Date('2025-01-01')),
    );
  });

  it('applies each supplied override while retaining other defaults', () => {
    expect(buildCategory({ id: 'cat-2', name: 'Transport' })).toEqual(
      new Category('cat-2', WORKSPACE_A, 'Transport', new Date('2025-01-01')),
    );
  });
});
