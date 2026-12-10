import { useState } from 'react';
import type { StoredTransaction } from '#model/transaction';

import { autoCategorize } from '#features/admin-rules/model';
import {
  buildApplyResult,
  countUncategorized,
  groupByCategoryId,
  type ApplyResult,
} from '#features/admin-rules/model/apply-rules';
import { useRulesStore } from '#features/admin-rules/store/useRulesStore';

interface UseApplyRulesResult {
  readonly handleApplyRules: () => void;
  readonly lastResult: ApplyResult | undefined;
}

export const useApplyRules = (
  transactions: ReadonlyArray<StoredTransaction>,
  bulkUpdateCategory: (ids: ReadonlyArray<string>, categoryId: string) => void,
): UseApplyRulesResult => {
  const rules = useRulesStore((s) => s.rules);
  const [lastResult, setLastResult] = useState<ApplyResult | undefined>(
    undefined,
  );

  const handleApplyRules = (): void => {
    const uncategorizedCount = countUncategorized(transactions);
    const results = autoCategorize(rules, transactions);
    const grouped = groupByCategoryId(results);

    grouped.forEach((ids, categoryId) => {
      bulkUpdateCategory([...ids], categoryId);
    });

    setLastResult(buildApplyResult(results.length, uncategorizedCount));
  };

  return {
    handleApplyRules,
    lastResult,
  };
};
