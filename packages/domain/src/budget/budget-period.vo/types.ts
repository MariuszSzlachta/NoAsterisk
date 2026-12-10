export type BudgetPeriod =
  | { readonly type: 'monthly' }
  | { readonly type: 'yearly' }
  | { readonly type: 'custom'; readonly dateFrom: Date; readonly dateTo: Date };
