import { Test } from '@nestjs/testing';
import { Category } from '@budget/domain';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { categories } from '@shared/infrastructure/database/schema';
import { PostgresCategoryRepository } from '@categories/infrastructure/postgres-category.repository';

describe('PostgresCategoryRepository', () => {
  it('maps scoped and id lookups, including a missing id', async () => {
    const createdAt = new Date('2025-01-01T00:00:00.000Z');
    const row = {
      id: 'category-1',
      workspaceId: 'workspace-1',
      name: 'Groceries',
      color: null,
      icon: null,
      createdAt,
    };
    const where = jest
      .fn()
      .mockResolvedValueOnce([row])
      .mockResolvedValueOnce([row])
      .mockResolvedValueOnce([]);
    const from = jest.fn(() => ({ where }));
    const select = jest.fn(() => ({ from }));
    const module = await Test.createTestingModule({
      providers: [
        PostgresCategoryRepository,
        { provide: DRIZZLE, useValue: { select } },
      ],
    }).compile();
    const repository = module.get(PostgresCategoryRepository);

    await expect(repository.findByWorkspaceId('workspace-1')).resolves.toEqual([
      new Category('category-1', 'workspace-1', 'Groceries', createdAt),
    ]);
    await expect(repository.findById('category-1')).resolves.toEqual(
      new Category('category-1', 'workspace-1', 'Groceries', createdAt),
    );
    await expect(repository.findById('missing')).resolves.toBeUndefined();
    expect(from).toHaveBeenCalledWith(categories);
    expect(where).toHaveBeenCalledTimes(3);
    await module.close();
  });

  it('skips the database query when no ids are requested', async () => {
    const select = jest.fn();
    const module = await Test.createTestingModule({
      providers: [
        PostgresCategoryRepository,
        { provide: DRIZZLE, useValue: { select } },
      ],
    }).compile();
    const repository = module.get(PostgresCategoryRepository);

    await expect(repository.findByIds([])).resolves.toEqual([]);
    expect(select).not.toHaveBeenCalled();
    await module.close();
  });

  it('maps requested ids and preserves save and delete operations', async () => {
    const createdAt = new Date('2025-01-01T00:00:00.000Z');
    const row = {
      id: 'category-1',
      workspaceId: 'workspace-1',
      name: 'Groceries',
      color: '#123456',
      icon: 'basket',
      createdAt,
    };
    const where = jest.fn().mockResolvedValue([row]);
    const from = jest.fn(() => ({ where }));
    const select = jest.fn(() => ({ from }));
    const onConflictDoUpdate = jest.fn().mockResolvedValue(undefined);
    const values = jest.fn(() => ({ onConflictDoUpdate }));
    const insert = jest.fn(() => ({ values }));
    const deleteWhere = jest.fn().mockResolvedValue(undefined);
    const deleteQuery = jest.fn(() => ({ where: deleteWhere }));
    const module = await Test.createTestingModule({
      providers: [
        PostgresCategoryRepository,
        { provide: DRIZZLE, useValue: { select, insert, delete: deleteQuery } },
      ],
    }).compile();
    const repository = module.get(PostgresCategoryRepository);
    const category = new Category(
      'category-1',
      'workspace-1',
      'Groceries',
      createdAt,
      '#123456',
      'basket',
    );

    await expect(repository.findByIds(['category-1'])).resolves.toEqual([
      category,
    ]);
    await expect(repository.save(category)).resolves.toBe(category);
    expect(insert).toHaveBeenCalledWith(categories);
    expect(values).toHaveBeenCalledWith({
      id: category.id,
      workspaceId: category.workspaceId,
      name: category.name,
      color: category.color,
      icon: category.icon,
      createdAt: category.createdAt,
    });
    expect(onConflictDoUpdate).toHaveBeenCalledWith({
      target: categories.id,
      set: { name: category.name, color: category.color, icon: category.icon },
    });

    await repository.delete('category-1');
    expect(deleteQuery).toHaveBeenCalledWith(categories);
    expect(deleteWhere).toHaveBeenCalledTimes(1);
    await module.close();
  });
});
