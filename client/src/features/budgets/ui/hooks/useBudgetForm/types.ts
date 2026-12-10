import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import type { BudgetType } from '#features/budgets/model/types/budget-type';

export interface BudgetFormValues {
  readonly budgetType: BudgetType;
  readonly name: string;
  readonly color: string;
  readonly limitAmount: string;
  readonly limitCurrency: string;
  readonly periodType: 'monthly' | 'yearly' | 'custom';
  readonly dateFrom: string;
  readonly dateTo: string;
}

export interface BudgetFormErrors {
  readonly name?: string;
  readonly limitAmount?: string;
  readonly dateFrom?: string;
  readonly dateTo?: string;
}

export interface UseBudgetFormProps {
  readonly editBudget?: BudgetRecord;
  readonly onClose: () => void;
  readonly initialBudgetType?: BudgetType;
  readonly workspaceId: string;
}

export interface UseBudgetFormReturn {
  readonly values: BudgetFormValues;
  readonly errors: BudgetFormErrors;
  readonly isSavings: boolean;
  readonly handleChange: (field: keyof BudgetFormValues, value: string) => void;
  readonly handleBudgetTypeChange: (type: BudgetType) => void;
  readonly handleSubmit: () => void;
  readonly isEditing: boolean;
}
