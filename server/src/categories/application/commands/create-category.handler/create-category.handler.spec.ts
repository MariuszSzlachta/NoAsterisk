import { CreateCategoryHandler } from '@categories/application/commands/create-category.handler';
import {
  buildMockRepo,
  WORKSPACE_A,
} from '@categories/application/__test-helpers__/category.builders';

describe('CreateCategoryHandler', () => {
  it('creates and persists the requested category in its workspace', async () => {
    const repo = buildMockRepo();
    repo.save.mockImplementation(async (category) => category);
    const handler = new CreateCategoryHandler(repo);

    const result = await handler.execute({
      workspaceId: WORKSPACE_A,
      name: 'Groceries',
    });

    expect(repo.save).toHaveBeenCalledWith(
      expect.objectContaining({ workspaceId: WORKSPACE_A, name: 'Groceries' }),
    );
    expect(result.id).toHaveLength(36);
    expect(result.id.split('-')).toHaveLength(5);
    expect(result.name).toBe('Groceries');
    expect(new Date(result.createdAt).toISOString()).toBe(result.createdAt);
  });
});
