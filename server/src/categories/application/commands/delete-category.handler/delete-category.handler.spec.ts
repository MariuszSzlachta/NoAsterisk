import { NotFoundException, ConflictException } from '@nestjs/common';
import { DeleteCategoryHandler } from '@categories/application/commands/delete-category.handler';
import { CategoryUsagePort } from '@categories/application/ports/category-usage.port';
import {
  WORKSPACE_A,
  WORKSPACE_B,
  buildMockRepo,
  buildCategory,
} from '@categories/application/__test-helpers__/category.builders';

describe('DeleteCategoryHandler', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  it('deletes category when workspace matches and not in use', async () => {
    const repo = buildMockRepo();
    const usageChecker: jest.Mocked<CategoryUsagePort> = {
      isCategoryInUse: jest.fn(),
    };
    const handler = new DeleteCategoryHandler(repo, usageChecker);
    const existing = buildCategory({ id: 'cat-1', workspaceId: WORKSPACE_A });
    repo.findById.mockResolvedValue(existing);
    usageChecker.isCategoryInUse.mockResolvedValue(false);

    await handler.execute({ id: 'cat-1', workspaceId: WORKSPACE_A });

    expect(repo.delete).toHaveBeenCalledWith('cat-1');
  });

  it('throws NotFoundException when category belongs to different workspace', async () => {
    const repo = buildMockRepo();
    const usageChecker: jest.Mocked<CategoryUsagePort> = {
      isCategoryInUse: jest.fn(),
    };
    const handler = new DeleteCategoryHandler(repo, usageChecker);
    const existing = buildCategory({ id: 'cat-1', workspaceId: WORKSPACE_A });
    repo.findById.mockResolvedValue(existing);

    await expect(
      handler.execute({ id: 'cat-1', workspaceId: WORKSPACE_B }),
    ).rejects.toThrow(NotFoundException);

    expect(repo.delete).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when category does not exist', async () => {
    const repo = buildMockRepo();
    const usageChecker: jest.Mocked<CategoryUsagePort> = {
      isCategoryInUse: jest.fn(),
    };
    const handler = new DeleteCategoryHandler(repo, usageChecker);
    repo.findById.mockResolvedValue(undefined);

    await expect(
      handler.execute({ id: 'non-existent', workspaceId: WORKSPACE_A }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws ConflictException when category is in use', async () => {
    const repo = buildMockRepo();
    const usageChecker: jest.Mocked<CategoryUsagePort> = {
      isCategoryInUse: jest.fn(),
    };
    const handler = new DeleteCategoryHandler(repo, usageChecker);
    const existing = buildCategory({ id: 'cat-1', workspaceId: WORKSPACE_A });
    repo.findById.mockResolvedValue(existing);
    usageChecker.isCategoryInUse.mockResolvedValue(true);

    await expect(
      handler.execute({ id: 'cat-1', workspaceId: WORKSPACE_A }),
    ).rejects.toThrow(ConflictException);

    expect(repo.delete).not.toHaveBeenCalled();
  });
});
