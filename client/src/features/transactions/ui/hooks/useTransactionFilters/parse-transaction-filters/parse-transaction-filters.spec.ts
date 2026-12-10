import { describe, expect, it } from 'vitest';

import { parseTransactionFilters } from '#features/transactions/ui/hooks/useTransactionFilters/parse-transaction-filters';

describe('parseTransactionFilters', () => {
  it('parses supported filter and sorting parameters', () => {
    expect(
      parseTransactionFilters(
        new URLSearchParams(
          'type=income&categoryId=food&dateFrom=2025-01-01&search=coffee&sortBy=amount&sortDir=asc',
        ),
      ),
    ).toEqual({
      filters: {
        type: 'income',
        categoryId: 'food',
        dateFrom: '2025-01-01',
        dateTo: undefined,
        search: 'coffee',
      },
      sort: { field: 'amount', direction: 'asc' },
    });
  });

  it('uses defaults for unsupported parameters', () => {
    expect(
      parseTransactionFilters(
        new URLSearchParams('type=transfer&sortBy=unknown&sortDir=sideways'),
      ),
    ).toEqual({
      filters: {
        type: undefined,
        categoryId: undefined,
        dateFrom: undefined,
        dateTo: undefined,
        search: undefined,
      },
      sort: { field: 'date', direction: 'desc' },
    });
  });
});
