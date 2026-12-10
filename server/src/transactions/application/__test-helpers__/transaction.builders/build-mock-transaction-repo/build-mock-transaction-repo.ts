import type { TransactionRepository } from '@transactions/application/ports/transaction.repository';

export const buildMockTransactionRepo =
  (): jest.Mocked<TransactionRepository> => ({
    save: jest.fn(),
    saveMany: jest.fn(),
    findById: jest.fn(),
    findUncategorized: jest.fn(),
    findPaged: jest.fn(),
    existsByCategoryId: jest.fn(),
    delete: jest.fn(),
  });
