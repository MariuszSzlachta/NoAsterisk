import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { AdminUserViewModel } from '#features/admin/model/types/admin-user-view-model';
import { useUsersTab } from '#features/admin/ui/hooks/useUsersTab';
import type { UseUsersTabResult } from '#features/admin/ui/hooks/useUsersTab/use-users-tab-result';
import { UsersTab } from '#features/admin/ui/UsersTab/UsersTab';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/admin/ui/hooks/useUsersTab', () => ({
  useUsersTab: vi.fn<() => UseUsersTabResult>(),
}));

describe('UsersTab', () => {
  it('forwards search changes to its tab hook', () => {
    const handleSearchChange =
      vi.fn<(event: { readonly target: { readonly value: string } }) => void>();
    vi.mocked(useUsersTab).mockReturnValue({
      status: 'loaded',
      users: [],
      totalUsers: 0,
      searchQuery: '',
      currentPage: 1,
      totalPages: 1,
      deleteTarget: undefined,
      isBlockPending: false,
      blockError: undefined,
      isDeletePending: false,
      deleteError: undefined,
      handleSearchChange,
      handlePrevPage: vi.fn<() => void>(),
      handleNextPage: vi.fn<() => void>(),
      handleBlock: vi.fn<(userId: string, block: boolean) => void>(),
      handleDeleteRequest: vi.fn<(user: AdminUserViewModel) => void>(),
      handleDeleteConfirm: vi.fn<() => void>(),
      handleDeleteCancel: vi.fn<() => void>(),
    });

    render(<UsersTab />);
    fireEvent.change(
      screen.getByPlaceholderText('admin.users.searchPlaceholder'),
      {
        target: { value: 'user@example.com' },
      },
    );

    expect(handleSearchChange).toHaveBeenCalledOnce();
  });
});
