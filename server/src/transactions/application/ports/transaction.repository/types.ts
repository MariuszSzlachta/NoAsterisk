export type TransactionSortField = 'date' | 'amount' | 'type' | 'createdAt';

export interface TransactionFilter {
  readonly type?: string;
  readonly categoryIds?: readonly string[];
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly amountMin?: number;
  readonly amountMax?: number;
  readonly description?: string;
}
