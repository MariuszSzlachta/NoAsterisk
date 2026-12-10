import { CategoryRepository } from '@categories/application/ports/category.repository';

export const buildMockRepo = (): jest.Mocked<CategoryRepository> => ({
  save: jest.fn(),
  findByWorkspaceId: jest.fn(),
  findById: jest.fn(),
  findByIds: jest.fn(),
  delete: jest.fn(),
});
