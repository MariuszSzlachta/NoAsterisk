import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { UserSection } from '#app/layouts/Sidebar/UserSection/UserSection';

const { mockHandleToggle } = vi.hoisted(() => ({
  mockHandleToggle: vi.fn<() => void>(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/user-settings', () => ({
  UserMenu: () => <div>user menu</div>,
  useUserMenu: () => ({ isOpen: false, handleToggle: mockHandleToggle }),
}));

describe('UserSection', () => {
  it('exposes and forwards the workspace menu action', () => {
    render(<UserSection />);

    const workspaceButton = screen.getByRole('button', {
      name: 'user.workspace',
    });
    expect(workspaceButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('user.email')).toBeInTheDocument();
    expect(screen.getByText('user menu')).toBeInTheDocument();

    fireEvent.click(workspaceButton);

    expect(mockHandleToggle).toHaveBeenCalledOnce();
  });
});
