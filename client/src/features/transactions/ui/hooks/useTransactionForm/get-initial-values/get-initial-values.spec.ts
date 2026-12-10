import { describe, expect, it } from 'vitest';

import { getInitialValues } from '#features/transactions/ui/hooks/useTransactionForm/get-initial-values';

describe('getInitialValues', () => {
  it('creates an empty expense form dated today', () => {
    expect(getInitialValues()).toEqual({
      title: '',
      amount: '',
      date: new Date().toISOString().slice(0, 10),
      type: 'expense',
      categoryId: '',
    });
  });
});
