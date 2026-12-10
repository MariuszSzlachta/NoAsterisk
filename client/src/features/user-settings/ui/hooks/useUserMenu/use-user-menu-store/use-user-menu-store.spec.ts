import { act } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useUserMenuStore } from '#features/user-settings/ui/hooks/useUserMenu/use-user-menu-store';

describe('useUserMenuStore', () => {
  beforeEach(() => {
    useUserMenuStore.setState({ isOpen: false });
  });

  it('toggles visibility and closes the menu explicitly', () => {
    act(() => {
      useUserMenuStore.getState().toggle();
    });
    expect(useUserMenuStore.getState().isOpen).toBe(true);

    act(() => {
      useUserMenuStore.getState().close();
    });
    expect(useUserMenuStore.getState().isOpen).toBe(false);
  });
});
