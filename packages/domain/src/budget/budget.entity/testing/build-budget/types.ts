import type { Budget } from '#domain/budget/budget.entity';
export type BudgetFixtureFields = Pick<
  Budget,
  | 'id'
  | 'workspaceId'
  | 'name'
  | 'color'
  | 'limitAmount'
  | 'limitCurrency'
  | 'period'
  | 'categoryIds'
  | 'createdAt'
  | 'isArchived'
>;
