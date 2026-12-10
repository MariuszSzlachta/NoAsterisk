import type { BudgetPeriod } from '#domain/budget/budget-period.vo';
import { DomainError } from '#domain/shared/domain-error';
export const validateBudgetPeriod = (period: BudgetPeriod): void => {
  if (period.type === 'custom') {
    if (period.dateFrom >= period.dateTo) {
      throw new DomainError(
        'Budget custom period dateFrom must be before dateTo',
      );
    }
  }
};
