import { describe, expect, it } from 'vitest';

import type { AnonymizationStatus } from '#features/csv-import/model/types';
import { getRowClass } from '#features/csv-import/ui/hooks/useAnonymizationGrid/get-row-class';
import type { AnonymizationGridRow } from '#features/csv-import/ui/hooks/useAnonymizationGrid/types';

const ROW_CLASS_CASES: ReadonlyArray<{
  readonly status: AnonymizationStatus;
  readonly expectedClass: string;
}> = [
  { status: 'safe', expectedClass: 'anonymization-row-safe' },
  {
    status: 'needs_review',
    expectedClass: 'anonymization-row-needs-review',
  },
  { status: 'anonymized', expectedClass: 'anonymization-row-anonymized' },
];

describe('getRowClass', () => {
  it.each(ROW_CLASS_CASES)(
    'maps $status status to its row class',
    ({ status, expectedClass }) => {
      const row: AnonymizationGridRow = {
        id: 'synthetic-row-1',
        date: '2025-01-02',
        title: 'Synthetic item',
        amount: -10,
        currency: 'PLN',
        anonymizationStatus: status,
        rowIndex: 0,
      };

      expect(getRowClass(row)).toBe(expectedClass);
    },
  );
});
