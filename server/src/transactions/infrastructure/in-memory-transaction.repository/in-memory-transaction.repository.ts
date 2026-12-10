import { Injectable } from '@nestjs/common';
import { Transaction } from '@budget/domain';
import type {
  TransactionFilter,
  TransactionRepository,
  TransactionSortField,
} from '@transactions/application/ports/transaction.repository';
import { applyTransactionFilters } from '@transactions/infrastructure/in-memory-transaction.repository/apply-transaction-filters';
import { applyTransactionSort } from '@transactions/infrastructure/in-memory-transaction.repository/apply-transaction-sort';
import type {
  PagedQuery,
  PagedResult,
} from '@shared/application/types/paged-query.types';

@Injectable()
export class InMemoryTransactionRepository implements TransactionRepository {
  private readonly store = new Map<string, Transaction>();

  async save(transaction: Transaction): Promise<Transaction> {
    this.store.set(transaction.id, transaction);
    return transaction;
  }

  async saveMany(transactions: readonly Transaction[]): Promise<void> {
    for (const t of transactions) {
      this.store.set(t.id, t);
    }
  }

  async findById(id: string): Promise<Transaction | undefined> {
    return this.store.get(id);
  }

  async findPaged(
    workspaceId: string,
    query: PagedQuery<TransactionFilter, TransactionSortField>,
  ): Promise<PagedResult<Transaction>> {
    const items = applyTransactionSort(
      applyTransactionFilters(
        [...this.store.values()],
        workspaceId,
        query.filter,
      ),
      query.sort?.field,
      query.sort?.direction,
    );

    const total = items.length;
    const { page, limit } = query.page;
    const offset = (page - 1) * limit;
    const data = items.slice(offset, offset + limit);

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findUncategorized(
    workspaceId: string,
  ): Promise<readonly Transaction[]> {
    return [...this.store.values()].filter(
      (t) => t.workspaceId === workspaceId && t.categoryIds.length === 0,
    );
  }

  async existsByCategoryId(categoryId: string): Promise<boolean> {
    return [...this.store.values()].some((t) =>
      t.categoryIds.includes(categoryId),
    );
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }
}
