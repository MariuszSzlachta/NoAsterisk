import { useCallback, useEffect, useState } from 'react';

import type { BudgetPeriodRecord } from '#features/budgets/model/types/budget-period-record';
import type { BudgetType } from '#features/budgets/model/types/budget-type';
import { useBudgetsStore } from '#features/budgets/store/useBudgetsStore';
import { DEFAULT_VALUES } from '#features/budgets/ui/hooks/useBudgetForm/default-values';
import { ERROR_CODES } from '#features/budgets/ui/hooks/useBudgetForm/error-codes';
import type {
  BudgetFormErrors,
  BudgetFormValues,
  UseBudgetFormProps,
  UseBudgetFormReturn,
} from '#features/budgets/ui/hooks/useBudgetForm/types';

export const useBudgetForm = ({
  editBudget,
  onClose,
  initialBudgetType,
  workspaceId,
}: UseBudgetFormProps): UseBudgetFormReturn => {
  const createBudget = useBudgetsStore((s) => s.createBudget);
  const updateBudget = useBudgetsStore((s) => s.updateBudget);

  const isEditing = editBudget !== undefined;

  const buildInitialValues = useCallback(
    (): BudgetFormValues =>
      editBudget
        ? {
            budgetType: editBudget.budgetType,
            name: editBudget.name,
            color: editBudget.color,
            limitAmount: String(editBudget.limitAmount),
            limitCurrency: editBudget.limitCurrency,
            periodType: editBudget.period?.type ?? 'monthly',
            dateFrom:
              editBudget.period?.type === 'custom'
                ? editBudget.period.dateFrom
                : '',
            dateTo:
              editBudget.period?.type === 'custom'
                ? editBudget.period.dateTo
                : '',
          }
        : { ...DEFAULT_VALUES, budgetType: initialBudgetType ?? 'standard' },
    [editBudget, initialBudgetType],
  );

  const [values, setValues] = useState<BudgetFormValues>(buildInitialValues);
  const [errors, setErrors] = useState<BudgetFormErrors>({});

  // Reset form state when editBudget context changes (handles modal reuse)
  useEffect(() => {
    setValues(buildInitialValues());
    setErrors({});
  }, [buildInitialValues]);

  const isSavings = values.budgetType === 'savings';

  const handleChange = (field: keyof BudgetFormValues, value: string): void => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleBudgetTypeChange = (type: BudgetType): void => {
    setValues((prev) => ({ ...prev, budgetType: type }));
    setErrors({});
  };

  const validate = (): BudgetFormErrors => {
    const nameError = values.name.trim()
      ? {}
      : { name: ERROR_CODES.nameRequired };

    if (isSavings) {
      const amount = Number(values.limitAmount);
      const goalError =
        values.limitAmount && (!Number.isFinite(amount) || amount < 0)
          ? { limitAmount: ERROR_CODES.goalInvalid }
          : {};

      return { ...nameError, ...goalError };
    }

    const amount = Number(values.limitAmount);
    const limitError =
      !values.limitAmount || !Number.isFinite(amount) || amount <= 0
        ? { limitAmount: ERROR_CODES.limitRequired }
        : {};

    if (values.periodType !== 'custom') {
      return { ...nameError, ...limitError };
    }

    const dateFromError = values.dateFrom
      ? {}
      : { dateFrom: ERROR_CODES.dateFromRequired };
    const dateToError = values.dateTo
      ? {}
      : { dateTo: ERROR_CODES.dateToRequired };
    const dateRangeError =
      values.dateFrom && values.dateTo && values.dateFrom >= values.dateTo
        ? { dateTo: ERROR_CODES.dateRangeInvalid }
        : {};

    return {
      ...nameError,
      ...limitError,
      ...dateFromError,
      ...dateToError,
      ...dateRangeError,
    };
  };

  const buildPeriod = (): BudgetPeriodRecord | null => {
    if (isSavings) {
      return null;
    }

    switch (values.periodType) {
      case 'monthly':
        return { type: 'monthly' };
      case 'yearly':
        return { type: 'yearly' };
      case 'custom':
        return {
          type: 'custom',
          dateFrom: values.dateFrom,
          dateTo: values.dateTo,
        };
    }
  };

  const handleSubmit = (): void => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const amount = values.limitAmount ? Number(values.limitAmount) : 0;

    if (editBudget !== undefined) {
      updateBudget(editBudget.id, {
        name: values.name,
        color: values.color,
        limitAmount: amount,
        limitCurrency: values.limitCurrency,
        period: buildPeriod(),
      });
    } else {
      createBudget({
        workspaceId,
        name: values.name,
        budgetType: values.budgetType,
        color: values.color,
        limitAmount: amount,
        limitCurrency: values.limitCurrency,
        period: buildPeriod(),
      });
    }

    onClose();
  };

  return {
    values,
    errors,
    isSavings,
    handleChange,
    handleBudgetTypeChange,
    handleSubmit,
    isEditing,
  };
};
