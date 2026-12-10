// ═══════════════════════════════════════════════════════════════════
// Transactions Feature — useTransactionForm Hook
// ═══════════════════════════════════════════════════════════════════

import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { RuleRecord } from '#model/rules/rule-record';

import type {
  CreateTransactionErrors,
  CreateTransactionFormValues,
} from '#features/transactions/model/create-transaction/types';
import {
  hasErrors,
  validateCreateTransaction,
} from '#features/transactions/model/create-transaction/validate-transaction';
import { useTransactionsStore } from '#features/transactions/store/useTransactionsStore';
import { getInitialValues } from '#features/transactions/ui/hooks/useTransactionForm/get-initial-values';
import { isErrorField } from '#features/transactions/ui/hooks/useTransactionForm/is-error-field';
import { useToast } from '#shared/hooks/useToast';

// ─── Types ───────────────────────────────────────────────────────

interface UseTransactionFormResult {
  readonly formValues: CreateTransactionFormValues;
  readonly errors: CreateTransactionErrors;
  readonly handleChange: <TKey extends keyof CreateTransactionFormValues>(
    field: TKey,
    value: CreateTransactionFormValues[TKey],
  ) => void;
  readonly handleSubmit: () => void;
}

// ─── Hook ────────────────────────────────────────────────────────

export const useTransactionForm = (
  onClose: () => void,
  rules: ReadonlyArray<RuleRecord> = [],
): UseTransactionFormResult => {
  const { t } = useTranslation();
  const addTransaction = useTransactionsStore((s) => s.addTransaction);
  const addToast = useToast((s) => s.addToast);

  const [formValues, setFormValues] =
    useState<CreateTransactionFormValues>(getInitialValues);
  const [errors, setErrors] = useState<CreateTransactionErrors>({});

  const handleChange = useCallback(
    <TKey extends keyof CreateTransactionFormValues>(
      field: TKey,
      value: CreateTransactionFormValues[TKey],
    ): void => {
      setFormValues((prev) => ({ ...prev, [field]: value }));
      // Clear error for field on change
      if (isErrorField(field) && errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [errors],
  );

  const handleSubmit = useCallback((): void => {
    const validationErrors = validateCreateTransaction(formValues);

    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    addTransaction(formValues, rules);
    addToast(t('transactions.form.successToast'), 'success');
    setFormValues(getInitialValues());
    setErrors({});
    onClose();
  }, [addTransaction, addToast, formValues, onClose, rules, t]);

  return {
    formValues,
    errors,
    handleChange,
    handleSubmit,
  };
};
