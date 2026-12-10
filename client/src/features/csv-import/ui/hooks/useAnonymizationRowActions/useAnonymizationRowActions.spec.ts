import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { AnonymizationGridRow } from '#features/csv-import/ui/hooks/useAnonymizationGrid/types';
import { useAnonymizationRowActions } from '#features/csv-import/ui/hooks/useAnonymizationRowActions/useAnonymizationRowActions';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const GRID_ROW: AnonymizationGridRow = {
  id: 'synthetic-row-1',
  date: '2026-12-10',
  title: 'Synthetic account contact PERSON_1',
  amount: -42,
  currency: 'PLN',
  anonymizationStatus: 'needs_review',
  rowIndex: 3,
};
const SAFE_GRID_ROW: AnonymizationGridRow = {
  ...GRID_ROW,
  anonymizationStatus: 'safe',
};

describe('useAnonymizationRowActions', () => {
  it('offers only edit for a safe row and passes its row index', () => {
    const onEdit = vi.fn<(rowIndex: number) => void>();
    const onRestore = vi.fn<(rowIndex: number) => void>();
    const { result } = renderHook(() =>
      useAnonymizationRowActions({ onEdit, onRestore }),
    );

    const actions = result.current(SAFE_GRID_ROW);
    expect(actions.map(({ label }) => label)).toEqual([
      'import.anonymization.popover.edit',
    ]);
    const [editAction] = actions;

    if (editAction === undefined) {
      throw new Error('Safe rows must have an edit action');
    }

    editAction.onClick(SAFE_GRID_ROW);
    expect(onEdit).toHaveBeenCalledWith(SAFE_GRID_ROW.rowIndex);
    expect(onRestore).not.toHaveBeenCalled();
  });

  it('offers restore and edit for a row that needs review', () => {
    const onEdit = vi.fn<(rowIndex: number) => void>();
    const onRestore = vi.fn<(rowIndex: number) => void>();
    const { result } = renderHook(() =>
      useAnonymizationRowActions({ onEdit, onRestore }),
    );

    const actions = result.current(GRID_ROW);
    expect(actions.map(({ label }) => label)).toEqual([
      'import.anonymization.popover.restore',
      'import.anonymization.popover.edit',
    ]);
    const [restoreAction, editAction] = actions;

    if (restoreAction === undefined || editAction === undefined) {
      throw new Error('Rows needing review must have restore and edit actions');
    }

    restoreAction.onClick(GRID_ROW);
    editAction.onClick(GRID_ROW);

    expect(onRestore).toHaveBeenCalledWith(GRID_ROW.rowIndex);
    expect(onEdit).toHaveBeenCalledWith(GRID_ROW.rowIndex);
  });
});
