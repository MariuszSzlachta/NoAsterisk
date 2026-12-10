import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useUserMenu } from '#features/user-settings/ui/hooks/useUserMenu';
import { useUserMenuStore } from '#features/user-settings/ui/hooks/useUserMenu/use-user-menu-store';

const mocks = vi.hoisted(() => ({
  navigate: vi.fn<(path: string) => void>(),
  logout: vi.fn<() => Promise<boolean>>(),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => mocks.navigate,
}));
vi.mock('#features/user-settings/api/useLogoutMutation', () => ({
  useLogoutMutation: () => ({ mutateAsync: mocks.logout }),
}));

describe('useUserMenu', () => {
  beforeEach(() => {
    useUserMenuStore.setState({ isOpen: false });
    mocks.navigate.mockReset();
    mocks.logout.mockReset().mockResolvedValue(true);
  });

  it('toggles and closes the menu through its store actions', () => {
    const { result } = renderHook(() => useUserMenu());

    act(() => {
      result.current.handleToggle();
    });
    expect(result.current.isOpen).toBe(true);

    act(() => {
      result.current.handleClose();
    });
    expect(result.current.isOpen).toBe(false);
  });

  it('closes the menu and navigates to settings', () => {
    const { result } = renderHook(() => useUserMenu());

    act(() => {
      result.current.handleToggle();
      result.current.handleSettings();
    });

    expect(result.current.isOpen).toBe(false);
    expect(mocks.navigate).toHaveBeenCalledWith('/settings');
  });
});
