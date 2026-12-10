import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useRecurringExpensesQuery } from '#features/dashboard-widgets/api/useRecurringExpensesQuery';
import { useRecurringExpensesWidget } from '#features/dashboard-widgets/ui/hooks/useRecurringExpensesWidget';

vi.mock('#features/dashboard-widgets/api/useRecurringExpensesQuery', () => ({
  useRecurringExpensesQuery: vi.fn<typeof useRecurringExpensesQuery>(),
}));

const mockQuery = vi.mocked(useRecurringExpensesQuery);

describe('useRecurringExpensesWidget', () => {
  it('passes through non-loaded query states', () => {
    mockQuery.mockReturnValue({ status: 'loading' });

    const { result } = renderHook(() => useRecurringExpensesWidget());

    expect(result.current).toEqual({ status: 'loading' });
  });
});
