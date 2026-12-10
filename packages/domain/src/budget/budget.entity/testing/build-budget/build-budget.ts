import { Budget } from '#domain/budget/budget.entity';
import type { BudgetFixtureFields } from '#domain/budget/budget.entity/testing/build-budget';
export const buildBudget = (
  overrides?: Partial<BudgetFixtureFields>,
): Budget => {
  const defaultConstructorArgs: BudgetFixtureFields = {
    id: 'id-1',
    workspaceId: 'ws-001',
    name: 'Zakupy',
    color: '#34d399',
    limitAmount: 2000,
    limitCurrency: 'PLN',
    period: { type: 'monthly' },
    categoryIds: ['cat-1'],
    createdAt: new Date('2026-01-01'),
    isArchived: false,
  };
  return new Budget(
    overrides?.id ?? defaultConstructorArgs.id,
    overrides?.workspaceId ?? defaultConstructorArgs.workspaceId,
    overrides?.name ?? defaultConstructorArgs.name,
    overrides?.color ?? defaultConstructorArgs.color,
    overrides?.limitAmount ?? defaultConstructorArgs.limitAmount,
    overrides?.limitCurrency ?? defaultConstructorArgs.limitCurrency,
    overrides?.period ?? defaultConstructorArgs.period,
    overrides?.categoryIds ?? defaultConstructorArgs.categoryIds,
    overrides?.createdAt ?? defaultConstructorArgs.createdAt,
    overrides?.isArchived ?? defaultConstructorArgs.isArchived,
  );
};
