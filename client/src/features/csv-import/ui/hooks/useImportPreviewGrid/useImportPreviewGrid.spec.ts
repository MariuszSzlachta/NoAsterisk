import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import type { TransactionRow } from '#features/csv-import/model/types';
import { useImportWizardStore } from '#features/csv-import/store/useImportWizardStore';
import { useImportPreviewGrid } from '#features/csv-import/ui/hooks/useImportPreviewGrid/useImportPreviewGrid';

const rows: readonly TransactionRow[] = [
  {
    id: 'synthetic-row-1',
    date: '2026-04-03',
    title: 'Synthetic purchase',
    amount: 25,
    currency: 'PLN',
    status: 'ok',
  },
];

describe('useImportPreviewGrid', () => {
  beforeEach(() => {
    useImportWizardStore.getState().reset();
  });

  it('returns the preview rows and stores changed selection', () => {
    useImportWizardStore.getState().setRows(rows);

    const { result } = renderHook(useImportPreviewGrid);

    expect(result.current.rows).toEqual(rows);

    act(() => {
      result.current.handleSelectionChange(['synthetic-row-1']);
    });

    expect(useImportWizardStore.getState().selectedRowIds).toEqual([
      'synthetic-row-1',
    ]);
  });
});
