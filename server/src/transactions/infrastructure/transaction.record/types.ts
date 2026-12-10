export interface TransactionRecord {
  readonly id: string;
  readonly workspace_id: string;
  readonly account_id: string;
  readonly amount: number;
  readonly currency: string;
  readonly type: string;
  readonly category_ids: readonly string[];
  readonly description: string;
  readonly date: string;
  readonly created_at: string;
  readonly content_hash?: string;
  readonly balance?: number;
}
