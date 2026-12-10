import { renderHook } from '@testing-library/react';
import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it, vi } from 'vitest';

import { useSavingsRateQuery } from '#features/dashboard-widgets/api/useSavingsRateQuery';
import { useSavingsRateWidget } from '#features/dashboard-widgets/ui/hooks/useSavingsRateWidget';

vi.mock('#features/dashboard-widgets/api/useSavingsRateQuery', () => ({
  useSavingsRateQuery: vi.fn<typeof useSavingsRateQuery>(),
}));

const mockQuery = vi.mocked(useSavingsRateQuery);
const transactions: readonly StoredTransaction[] = [];

describe('useSavingsRateWidget', () => {
  it('passes through non-loaded query states', () => {
    mockQuery.mockReturnValue({ status: 'loading' });

    const { result } = renderHook(() => useSavingsRateWidget(transactions));

    expect(result.current).toEqual({ status: 'loading' });
  });
});
