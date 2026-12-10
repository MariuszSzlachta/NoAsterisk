import { useMemo, type PropsWithChildren } from 'react';
import { MemoryRouter, useSearchParams } from 'react-router-dom';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useTransactionToolbar } from '#features/transactions/ui/hooks/useTransactionToolbar';

const INITIAL_ENTRY =
  '/transactions?type=expense&search=latte&dateFrom=2026-03-01';

const ToolbarRouter = ({ children }: PropsWithChildren): React.JSX.Element => {
  const initialEntries = useMemo(() => [INITIAL_ENTRY], []);
  return (
    <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
  );
};

describe('useTransactionToolbar', () => {
  it('derives controls from URL filters and updates type and date filters', () => {
    const { result } = renderHook(
      () => {
        const toolbar = useTransactionToolbar();
        const [params] = useSearchParams();
        return { toolbar, params };
      },
      { wrapper: ToolbarRouter },
    );

    expect(result.current.toolbar.searchValue).toBe('latte');
    expect(result.current.toolbar.activeTypeTab).toBe('expense');
    expect(result.current.toolbar.dateRange?.from?.toISOString()).toContain(
      '2026-03-01',
    );

    act(() => {
      result.current.toolbar.handleTypeTabChange('all');
    });
    expect(result.current.params.has('type')).toBe(false);

    act(() => {
      result.current.toolbar.handleDateRangeChange({
        from: new Date('2026-03-02T00:00:00.000Z'),
        to: new Date('2026-03-04T00:00:00.000Z'),
      });
    });
    expect(result.current.params.get('dateFrom')).toBe('2026-03-02');
    expect(result.current.params.get('dateTo')).toBe('2026-03-04');
  });
});
