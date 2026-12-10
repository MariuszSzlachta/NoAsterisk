import { CategoriesController } from '@categories/presentation/categories.controller';
import type { CreateCategoryHandler } from '@categories/application/commands/create-category.handler';
import type { DeleteCategoryHandler } from '@categories/application/commands/delete-category.handler';
import type { UpdateCategoryHandler } from '@categories/application/commands/update-category.handler';
import type { GetCategoriesHandler } from '@categories/application/queries/get-categories';
import type { CategoryResponseDto } from '@categories/application/dto/category-response';
import type { CurrentUserPayload } from '@auth/presentation/decorators/current-user.decorator';

describe('CategoriesController', () => {
  it('maps authenticated workspace and parsed input to each handler', async () => {
    const categoryResponse: CategoryResponseDto = {
      id: 'category-1',
      name: 'Groceries',
      createdAt: '2025-03-04T05:06:07.000Z',
    };
    const currentUser: CurrentUserPayload = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'member',
    };
    const createHandler: Pick<CreateCategoryHandler, 'execute'> = {
      execute: jest
        .fn<
          ReturnType<CreateCategoryHandler['execute']>,
          Parameters<CreateCategoryHandler['execute']>
        >()
        .mockResolvedValue(categoryResponse),
    };
    const updateHandler: Pick<UpdateCategoryHandler, 'execute'> = {
      execute: jest
        .fn<
          ReturnType<UpdateCategoryHandler['execute']>,
          Parameters<UpdateCategoryHandler['execute']>
        >()
        .mockResolvedValue(categoryResponse),
    };
    const deleteHandler: Pick<DeleteCategoryHandler, 'execute'> = {
      execute: jest
        .fn<
          ReturnType<DeleteCategoryHandler['execute']>,
          Parameters<DeleteCategoryHandler['execute']>
        >()
        .mockResolvedValue(undefined),
    };
    const getHandler: Pick<GetCategoriesHandler, 'execute'> = {
      execute: jest
        .fn<
          ReturnType<GetCategoriesHandler['execute']>,
          Parameters<GetCategoriesHandler['execute']>
        >()
        .mockResolvedValue([categoryResponse]),
    };
    const controller = new CategoriesController(
      createHandler,
      updateHandler,
      deleteHandler,
      getHandler,
    );

    await expect(
      controller.create(currentUser, { name: 'Groceries' }),
    ).resolves.toEqual(categoryResponse);
    expect(createHandler.execute).toHaveBeenCalledWith({
      workspaceId: currentUser.workspaceId,
      name: 'Groceries',
    });

    await expect(controller.findAll(currentUser)).resolves.toEqual([
      categoryResponse,
    ]);
    expect(getHandler.execute).toHaveBeenCalledWith(currentUser.workspaceId);

    await expect(
      controller.update(currentUser, 'category-1', { name: 'Food' }),
    ).resolves.toEqual(categoryResponse);
    expect(updateHandler.execute).toHaveBeenCalledWith({
      id: 'category-1',
      workspaceId: currentUser.workspaceId,
      name: 'Food',
    });

    await expect(
      controller.delete(currentUser, 'category-1'),
    ).resolves.toBeUndefined();
    expect(deleteHandler.execute).toHaveBeenCalledWith({
      id: 'category-1',
      workspaceId: currentUser.workspaceId,
    });
  });
});
