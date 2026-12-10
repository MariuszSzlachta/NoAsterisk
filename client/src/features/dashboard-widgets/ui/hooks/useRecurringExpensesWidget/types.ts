export interface RecurringExpenseVM {
  readonly id: string;
  readonly name: string;
  readonly amount: string;
  readonly cycle: string;
}

export interface RecurringExpensesWidgetVM {
  readonly items: readonly RecurringExpenseVM[];
  readonly total: string;
}
