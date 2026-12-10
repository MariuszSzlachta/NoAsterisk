export interface TransactionResponseDto {
  readonly id: string;
  readonly accountId: string;
  readonly amount: number;
  readonly currency: string;
  readonly type: 'income' | 'expense' | 'adjustment';
  readonly categoryIds: readonly string[];
  readonly description: string;
  readonly date: string;
  readonly createdAt: string;
  readonly balance?: number;
}
