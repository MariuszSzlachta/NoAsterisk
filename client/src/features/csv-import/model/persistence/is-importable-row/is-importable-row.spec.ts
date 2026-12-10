import { describe, expect, it } from 'vitest';

import { isImportableRow } from '#features/csv-import/model/persistence/is-importable-row';
import type { RowStatus } from '#features/csv-import/model/transformation/types/row-status';

describe('isImportableRow', () => {
  it.each<RowStatus>(['ok', 'warning'])(
    'allows %s rows to be imported',
    (status) => {
      expect(
        isImportableRow({
          id: 'row-1',
          date: '2025-01-02',
          title: 'Synthetic item',
          amount: -10,
          currency: 'PLN',
          status,
        }),
      ).toBe(true);
    },
  );

  it.each<RowStatus>(['duplicate', 'error'])(
    'rejects %s rows from import',
    (status) => {
      expect(
        isImportableRow({
          id: 'row-1',
          date: '2025-01-02',
          title: 'Synthetic item',
          amount: -10,
          currency: 'PLN',
          status,
        }),
      ).toBe(false);
    },
  );
});
