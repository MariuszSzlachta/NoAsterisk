import { GetCategoriesHandler } from '@categories/application/queries/get-categories';
import {
  WORKSPACE_A,
  buildCategory,
  buildMockRepo,
} from '@categories/application/__test-helpers__/category.builders';

describe('GetCategoriesHandler', () => {
  it('returns only categories for the given workspace', async () => {
    const repo = buildMockRepo();
    const handler = new GetCategoriesHandler(repo);
    const category = buildCategory({ id: 'cat-1', workspaceId: WORKSPACE_A });
    repo.findByWorkspaceId.mockResolvedValue([category]);

    const result = await handler.execute(WORKSPACE_A);

    expect(repo.findByWorkspaceId).toHaveBeenCalledWith(WORKSPACE_A);
    expect(result).toHaveLength(1);
    expect(result).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'cat-1' })]),
    );
  });

  it('returns empty array when workspace has no categories', async () => {
    const repo = buildMockRepo();
    const handler = new GetCategoriesHandler(repo);
    repo.findByWorkspaceId.mockResolvedValue([]);

    const result = await handler.execute(WORKSPACE_A);

    expect(result).toHaveLength(0);
  });
});
