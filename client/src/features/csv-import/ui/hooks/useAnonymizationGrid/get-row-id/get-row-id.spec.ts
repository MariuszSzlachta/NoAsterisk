import { describe, expect, it } from 'vitest';

import { getRowId } from '#features/csv-import/ui/hooks/useAnonymizationGrid/get-row-id';
import type { AnonymizationGridRow } from '#features/csv-import/ui/hooks/useAnonymizationGrid/types';

describe('getRowId', () => {
  it('returns the stable anonymization row id', () => {
    const row: AnonymizationGridRow = {
      id: 'synthetic-row-1',
      date: '2025-01-02',
      title: 'Synthetic item',
      amount: -10,
      currency: 'PLN',
      anonymizationStatus: 'safe',
      rowIndex: 0,
    };

    expect(getRowId(row)).toBe('synthetic-row-1');
  });
});
