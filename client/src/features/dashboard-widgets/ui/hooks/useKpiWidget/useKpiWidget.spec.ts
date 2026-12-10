import type { StoredTransaction } from '#model/transaction/types';
import { describe, expect, it, vi } from 'vitest';

import { useKpiQuery } from '#features/dashboard-widgets/api/useKpiQuery';
import { useKpiWidget } from '#features/dashboard-widgets/ui/hooks/useKpiWidget';
import { getArrayEntry } from '#shared/lib/get-array-entry';

vi.mock('#features/dashboard-widgets/api/useKpiQuery', () => ({
  useKpiQuery: vi.fn<typeof useKpiQuery>(),
}));

const mockUseKpiQuery = vi.mocked(useKpiQuery);
const transactions: readonly StoredTransaction[] = [];

describe('useKpiWidget', () => {
  it('returns loading state when query is loading', () => {
    mockUseKpiQuery.mockReturnValue({ status: 'loading' });

    const result = useKpiWidget(transactions);

    expect(result).toEqual({ status: 'loading' });
  });

  it('returns loaded state with mapped VMs when query succeeds', () => {
    mockUseKpiQuery.mockReturnValue({
      status: 'loaded',
      data: [
        {
          id: 'balance',
          label: 'Saldo',
          value: '100 zł',
          deltaPercent: '+5%',
          trend: 'up',
        },
      ],
    });

    const result = useKpiWidget(transactions);
    expect(result.status).toBe('loaded');
    const data = result.status === 'loaded' ? result.data : [];
    const item = getArrayEntry(data, 0);

    expect(data).toHaveLength(1);
    expect(item.label).toBe('Saldo');
    expect(item.delta).toBe('+5%');
    expect(item.icon).toBeDefined();
    expect(item.iconHref).toBe('/analytics?metric=balance');
  });

  it('returns loaded with fallback icon for unknown id', () => {
    mockUseKpiQuery.mockReturnValue({
      status: 'loaded',
      data: [{ id: 'balance', label: 'Unknown', value: '0 zł' }],
    });

    const result = useKpiWidget(transactions);
    expect(result.status).toBe('loaded');
    const data = result.status === 'loaded' ? result.data : [];
    const item = getArrayEntry(data, 0);

    expect(item.icon).toBeDefined();
    expect(item.iconHref).toBe('/analytics?metric=balance');
  });
});
