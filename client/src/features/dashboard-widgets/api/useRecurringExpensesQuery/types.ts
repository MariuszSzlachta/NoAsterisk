export interface RecurringExpenseDto {
  readonly id: string;
  readonly name: string;
  readonly amount: number;
  readonly cycle: 'monthly' | 'yearly';
}
