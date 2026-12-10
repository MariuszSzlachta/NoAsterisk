import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useAddTransactionModal } from '#features/transactions/ui/hooks/useAddTransactionModal';

describe('useAddTransactionModal', () => {
  it('opens and closes the modal through its handlers', () => {
    const { result } = renderHook(() => useAddTransactionModal());

    expect(result.current.isModalOpen).toBe(false);

    act(() => {
      result.current.handleOpenModal();
    });

    expect(result.current.isModalOpen).toBe(true);

    act(() => {
      result.current.handleCloseModal();
    });

    expect(result.current.isModalOpen).toBe(false);
  });
});
