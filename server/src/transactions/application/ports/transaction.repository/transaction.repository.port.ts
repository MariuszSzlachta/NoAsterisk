import type { Transaction } from '@budget/domain';
import type {
  PagedQuery,
  PagedResult,
} from '@shared/application/types/paged-query.types';
import type {
  TransactionFilter,
  TransactionSortField,
} from '@transactions/application/ports/transaction.repository/types';

export interface TransactionRepository {
  save(transaction: Transaction): Promise<Transaction>;
  saveMany(transactions: readonly Transaction[]): Promise<void>;
  findById(id: string): Promise<Transaction | undefined>;
  findUncategorized(workspaceId: string): Promise<readonly Transaction[]>;
  findPaged(
    workspaceId: string,
    query: PagedQuery<TransactionFilter, TransactionSortField>,
  ): Promise<PagedResult<Transaction>>;
  // ARCH-EXCEPTION: global-scope — existsByCategoryId uses category UUID (globally unique).
  // Handler verifies workspace ownership before calling delete. Defense-in-depth gap accepted.
  existsByCategoryId(categoryId: string): Promise<boolean>;
  delete(id: string): Promise<void>;
}
