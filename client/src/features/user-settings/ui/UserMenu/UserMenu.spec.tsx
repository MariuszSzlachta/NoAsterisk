import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useUserMenu } from '#features/user-settings/ui/hooks/useUserMenu';
import type { UseUserMenuResult } from '#features/user-settings/ui/hooks/useUserMenu/use-user-menu-result';
import { UserMenu } from '#features/user-settings/ui/UserMenu/UserMenu';

const mocks = vi.hoisted(() => ({
  handleClose: vi.fn<() => void>(),
  handleSettings: vi.fn<() => void>(),
  handleLogout: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('#features/user-settings/ui/hooks/useUserMenu', () => ({
  useUserMenu: vi.fn<() => UseUserMenuResult>(),
}));

describe('UserMenu', () => {
  it('exposes settings, logout and backdrop actions when open', () => {
    vi.mocked(useUserMenu).mockReturnValue({
      isOpen: true,
      handleToggle: vi.fn<() => void>(),
      handleClose: mocks.handleClose,
      handleSettings: mocks.handleSettings,
      handleLogout: mocks.handleLogout,
    });

    render(<UserMenu />);

    fireEvent.click(
      screen.getByRole('menuitem', { name: 'settings.userMenu.settings' }),
    );
    fireEvent.click(
      screen.getByRole('menuitem', { name: 'settings.userMenu.logout' }),
    );
    fireEvent.click(screen.getByRole('presentation'));

    expect(mocks.handleSettings).toHaveBeenCalledOnce();
    expect(mocks.handleLogout).toHaveBeenCalledOnce();
    expect(mocks.handleClose).toHaveBeenCalledOnce();
  });
});
