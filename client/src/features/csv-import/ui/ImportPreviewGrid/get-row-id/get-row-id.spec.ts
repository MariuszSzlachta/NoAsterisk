import { describe, expect, it } from 'vitest';

import type { TransactionRow } from '#features/csv-import/model/types';
import { getRowId } from '#features/csv-import/ui/ImportPreviewGrid/get-row-id';

describe('getRowId', () => {
  it('returns the stable transaction row id', () => {
    const row: TransactionRow = {
      id: 'synthetic-row-1',
      date: '2025-01-02',
      title: 'Synthetic item',
      amount: -10,
      currency: 'PLN',
      status: 'ok',
    };

    expect(getRowId(row)).toBe('synthetic-row-1');
  });
});
