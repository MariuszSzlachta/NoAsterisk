import type {
  TransactionFilter,
  TransactionSortField,
} from '@transactions/application/ports/transaction.repository';
import type { PagedQuery } from '@shared/application/types/paged-query.types';

export interface GetTransactionsPagedQuery {
  readonly workspaceId: string;
  readonly paged: PagedQuery<TransactionFilter, TransactionSortField>;
}
