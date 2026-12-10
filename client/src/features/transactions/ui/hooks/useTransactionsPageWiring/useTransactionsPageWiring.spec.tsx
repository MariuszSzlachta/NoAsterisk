import { renderHook } from '@testing-library/react';
import { STUB_CATEGORIES } from '#model/category';
import { describe, expect, it } from 'vitest';

import { useTransactionsPageWiring } from '#features/transactions/ui/hooks/useTransactionsPageWiring';

describe('useTransactionsPageWiring', () => {
  it('provides categories and selection handlers for the page', () => {
    const { result } = renderHook(() => useTransactionsPageWiring());

    expect(result.current.categories).toBe(STUB_CATEGORIES);
    expect(result.current.selectionCount).toBe(0);
    expect(typeof result.current.handleSelectionChange).toBe('function');
    expect(typeof result.current.handleBulkCategoryChange).toBe('function');
  });
});
