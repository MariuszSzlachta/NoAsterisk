import { CategoryUsageAdapter } from '@transactions/infrastructure/category-usage.adapter';
import type { TransactionRepository } from '@transactions/application/ports/transaction.repository';

describe('CategoryUsageAdapter', () => {
  it.each([true, false])(
    'returns the repository result when the category is in use: %s',
    async (isInUse) => {
      const repo: TransactionRepository = {
        save: jest.fn(),
        saveMany: jest.fn(),
        findById: jest.fn(),
        findUncategorized: jest.fn(),
        findPaged: jest.fn(),
        existsByCategoryId: jest.fn().mockResolvedValue(isInUse),
        delete: jest.fn(),
      };
      const adapter = new CategoryUsageAdapter(repo);

      await expect(adapter.isCategoryInUse('category-id')).resolves.toBe(
        isInUse,
      );
      expect(repo.existsByCategoryId).toHaveBeenCalledWith('category-id');
    },
  );
});
