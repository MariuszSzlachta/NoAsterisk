import type { CategoryRepository } from '@categories/application/ports/category.repository';

export const buildMockCategoryRepo = (): jest.Mocked<CategoryRepository> => ({
  save: jest.fn(),
  findByWorkspaceId: jest.fn(),
  findById: jest.fn(),
  findByIds: jest.fn(),
  delete: jest.fn(),
});
