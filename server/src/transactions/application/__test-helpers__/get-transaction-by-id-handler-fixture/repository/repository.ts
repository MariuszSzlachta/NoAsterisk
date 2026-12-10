import { TransactionRepository } from '@transactions/application/ports/transaction.repository';
import { buildMockTransactionRepo } from '@transactions/application/__test-helpers__/transaction.builders';

export const repo: jest.Mocked<TransactionRepository> =
  buildMockTransactionRepo();
