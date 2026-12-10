import { useMemo, type PropsWithChildren } from 'react';
import { MemoryRouter, useSearchParams } from 'react-router-dom';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useTransactionFilters } from '#features/transactions/ui/hooks/useTransactionFilters';

const INITIAL_ENTRY = '/transactions?type=income&search=coffee';

const FilterRouter = ({ children }: PropsWithChildren): React.JSX.Element => {
  const initialEntries = useMemo(() => [INITIAL_ENTRY], []);
  return (
    <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
  );
};

describe('useTransactionFilters', () => {
  it('reads filter state and applies page and sort changes to the URL', () => {
    const { result } = renderHook(
      () => {
        const filters = useTransactionFilters();
        const [params] = useSearchParams();
        return { filters, params };
      },
      { wrapper: FilterRouter },
    );

    expect(result.current.filters.filters.type).toBe('income');
    expect(result.current.filters.filters.search).toBe('coffee');
    expect(result.current.filters.pageSize).toBe(50);

    act(() => {
      result.current.filters.setPage(3);
    });
    expect(result.current.params.get('page')).toBe('3');

    act(() => {
      result.current.filters.setSort('amount', 'asc');
    });
    expect(result.current.params.get('sortBy')).toBe('amount');
    expect(result.current.params.get('sortDir')).toBe('asc');
    expect(result.current.params.has('page')).toBe(false);
  });
});
