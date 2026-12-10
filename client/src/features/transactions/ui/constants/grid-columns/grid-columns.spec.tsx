import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { TransactionViewModel } from '#features/transactions/model/types';
import { TRANSACTION_GRID_COLUMNS } from '#features/transactions/ui/constants/grid-columns';

const TRANSACTION: TransactionViewModel = {
  id: 'transaction-1',
  date: '2026-12-09',
  dateFormatted: '09.12.2026',
  merchant: 'Market',
  description: 'Groceries',
  amount: -19.99,
  currency: 'EUR',
  type: 'expense',
  categoryLabel: 'Food',
  categoryColor: '#112233',
  accountName: 'Main account',
};

describe('TRANSACTION_GRID_COLUMNS', () => {
  it('renders the category label and its color', () => {
    const categoryColumn = TRANSACTION_GRID_COLUMNS.find(
      ({ field }) => field === 'categoryLabel',
    );
    const markup = renderToStaticMarkup(
      categoryColumn?.cellRenderer?.({
        data: TRANSACTION,
        value: TRANSACTION.categoryLabel ?? '',
        rowIndex: 0,
      }),
    );

    expect(markup).toContain('Food');
    expect(markup).toContain('fill="#112233"');
  });

  it('renders the amount with its currency and expense color', () => {
    const amountColumn = TRANSACTION_GRID_COLUMNS.find(
      ({ field }) => field === 'amount',
    );
    const markup = renderToStaticMarkup(
      amountColumn?.cellRenderer?.({
        data: TRANSACTION,
        value: TRANSACTION.amount,
        rowIndex: 0,
      }),
    );

    expect(markup).toContain('-19,99');
    expect(markup).toContain('text-expense');
  });
});
