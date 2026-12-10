import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DictionariesTab } from '#features/admin/ui/DictionariesTab/DictionariesTab';
import { useDictionariesTab } from '#features/admin/ui/hooks/useDictionariesTab';
import type { UseDictionariesTabResult } from '#features/admin/ui/hooks/useDictionariesTab/use-dictionaries-tab-result';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/admin/ui/hooks/useDictionariesTab', () => ({
  useDictionariesTab: vi.fn<() => UseDictionariesTabResult>(),
}));

const SEARCH_TABS: UseDictionariesTabResult['subTabs'] = [
  { id: 'cities', label: 'admin.dictTypes.cities', count: 0 },
];

describe('DictionariesTab', () => {
  it('forwards search changes to its tab hook', () => {
    const handleSearchChange =
      vi.fn<(event: { readonly target: { readonly value: string } }) => void>();
    vi.mocked(useDictionariesTab).mockReturnValue({
      subTabs: SEARCH_TABS,
      activeType: 'cities',
      entries: [],
      totalEntries: 0,
      displayRange: '0–0',
      searchQuery: '',
      currentPage: 1,
      totalPages: 1,
      showAddModal: false,
      showBulkModal: false,
      handleSubTabChange: vi.fn<(id: string) => void>(),
      handleSearchChange,
      handlePrevPage: vi.fn<() => void>(),
      handleNextPage: vi.fn<() => void>(),
      handleOpenAdd: vi.fn<() => void>(),
      handleCloseAdd: vi.fn<() => void>(),
      handleOpenBulk: vi.fn<() => void>(),
      handleCloseBulk: vi.fn<() => void>(),
    });

    render(<DictionariesTab />);
    fireEvent.change(
      screen.getByPlaceholderText('admin.dict.searchPlaceholder'),
      {
        target: { value: 'Warsaw' },
      },
    );

    expect(handleSearchChange).toHaveBeenCalledOnce();
  });
});
