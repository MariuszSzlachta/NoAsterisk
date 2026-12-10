import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useTransactionSelection } from '#features/transactions/ui/hooks/useTransactionSelection';

describe('useTransactionSelection', () => {
  it('tracks selected IDs and clears the selection', () => {
    const { result } = renderHook(() => useTransactionSelection());

    act(() => {
      result.current.handleSelectionChange(['tx-a', 'tx-b']);
    });
    expect(result.current.selectedIds).toEqual(['tx-a', 'tx-b']);
    expect(result.current.selectionCount).toBe(2);
    expect(result.current.hasSelection).toBe(true);

    act(() => {
      result.current.clearSelection();
    });
    expect(result.current.selectedIds).toEqual([]);
    expect(result.current.hasSelection).toBe(false);
  });
});
