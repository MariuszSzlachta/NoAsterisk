import { Inject, Injectable } from '@nestjs/common';
import { eq, and, sql, desc, asc, gte, lte, ilike } from 'drizzle-orm';
import type { Transaction } from '@budget/domain';
import type {
  TransactionRepository,
  TransactionFilter,
  TransactionSortField,
} from '@transactions/application/ports/transaction.repository';
import type {
  PagedQuery,
  PagedResult,
} from '@shared/application/types/paged-query.types';
import { SortDirection } from '@shared/application/types/paged-query.types';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import { transactions } from '@shared/infrastructure/database/schema';
import { transactionDescriptionEscapePattern } from '@transactions/infrastructure/transaction-description-escape-pattern';
import { mapTransactionToPostgresRow } from '@transactions/infrastructure/map-transaction-to-postgres-row';
import { mapPostgresRowToTransaction } from '@transactions/infrastructure/map-postgres-row-to-transaction';
import { getTransactionSortColumn } from '@transactions/infrastructure/get-transaction-sort-column';

@Injectable()
export class PostgresTransactionRepository implements TransactionRepository {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDatabase) {}

  async save(transaction: Transaction): Promise<Transaction> {
    await this.db
      .insert(transactions)
      .values(mapTransactionToPostgresRow(transaction))
      .onConflictDoUpdate({
        target: transactions.id,
        set: {
          title: transaction.description,
          amount: transaction.money.amount.toString(),
          currency: transaction.money.currency,
          type: transaction.type,
          date: transaction.date,
          categoryIds: [...transaction.categoryIds],
          budgetId: transaction.budgetId ?? null,
        },
      });
    return transaction;
  }

  async saveMany(txns: readonly Transaction[]): Promise<void> {
    if (txns.length === 0) {
      return;
    }

    await this.db
      .insert(transactions)
      .values(txns.map(mapTransactionToPostgresRow));
  }

  // ARCH-EXCEPTION: global-scope findById — UUID is unguessable,
  // handler verifies workspace ownership post-fetch. Defense-in-depth gap accepted.
  async findById(id: string): Promise<Transaction | undefined> {
    const rows = await this.db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id));
    return mapPostgresRowToTransaction(rows[0]);
  }

  async findUncategorized(
    workspaceId: string,
  ): Promise<readonly Transaction[]> {
    const rows = await this.db
      .select()
      .from(transactions)
      .where(
        and(
          eq(transactions.workspaceId, workspaceId),
          sql`${transactions.categoryIds} = '[]'::jsonb`,
        ),
      );
    return rows
      .map(mapPostgresRowToTransaction)
      .filter((t): t is Transaction => t !== undefined);
  }

  async findPaged(
    workspaceId: string,
    query: PagedQuery<TransactionFilter, TransactionSortField>,
  ): Promise<PagedResult<Transaction>> {
    const { page, sort, filter } = query;
    const offset = (page.page - 1) * page.limit;

    const conditions = [
      eq(transactions.workspaceId, workspaceId),
      ...(filter?.type ? [eq(transactions.type, filter.type)] : []),
      ...(filter?.categoryIds && filter.categoryIds.length > 0
        ? filter.categoryIds.map(
            (catId) =>
              sql`${transactions.categoryIds} @> ${JSON.stringify([catId])}::jsonb`,
          )
        : []),
      ...(filter?.dateFrom ? [gte(transactions.date, filter.dateFrom)] : []),
      ...(filter?.dateTo ? [lte(transactions.date, filter.dateTo)] : []),
      ...(filter?.amountMin !== undefined
        ? [gte(transactions.amount, filter.amountMin.toString())]
        : []),
      ...(filter?.amountMax !== undefined
        ? [lte(transactions.amount, filter.amountMax.toString())]
        : []),
      ...(filter?.description
        ? [
            ilike(
              transactions.title,
              `%${filter.description.replace(
                transactionDescriptionEscapePattern,
                '\\$&',
              )}%`,
            ),
          ]
        : []),
    ];

    const whereClause = and(...conditions);

    const sortColumn = getTransactionSortColumn(sort?.field ?? 'date');
    const sortDir =
      sort?.direction === SortDirection.Asc
        ? asc(sortColumn)
        : desc(sortColumn);

    // These are independent read-only queries; running them concurrently reduces latency.
    // They do not form a write transaction, so a rejected query correctly rejects the whole read.
    const [rows, countResult] = await Promise.all([
      this.db
        .select()
        .from(transactions)
        .where(whereClause)
        .orderBy(sortDir)
        .limit(page.limit)
        .offset(offset),
      this.db
        .select({ count: sql<number>`count(*)::int` })
        .from(transactions)
        .where(whereClause),
    ]);

    const total = countResult[0]?.count ?? 0;

    return {
      data: rows
        .map(mapPostgresRowToTransaction)
        .filter((t): t is Transaction => t !== undefined),
      meta: {
        page: page.page,
        limit: page.limit,
        total,
        totalPages: Math.ceil(total / page.limit),
      },
    };
  }

  async existsByCategoryId(categoryId: string): Promise<boolean> {
    const rows = await this.db
      .select({ id: transactions.id })
      .from(transactions)
      .where(
        sql`${transactions.categoryIds} @> ${JSON.stringify([categoryId])}::jsonb`,
      )
      .limit(1);
    return rows.length > 0;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(transactions).where(eq(transactions.id, id));
  }
}
