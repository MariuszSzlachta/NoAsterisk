import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MobileSidebarOverlay } from '#app/layouts/AppShell/MobileSidebarOverlay/MobileSidebarOverlay';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#app/layouts/Sidebar', () => ({
  Sidebar: ({
    isAdminArea,
    onNavigate,
  }: {
    readonly isAdminArea: boolean;
    readonly onNavigate: () => void;
  }) => (
    <button type="button" onClick={onNavigate}>
      {isAdminArea ? 'admin sidebar' : 'user sidebar'}
    </button>
  ),
}));

describe('MobileSidebarOverlay', () => {
  it('closes from the backdrop and forwards navigation close events', () => {
    const onClose = vi.fn<() => void>();

    render(<MobileSidebarOverlay isAdminArea onClose={onClose} />);

    expect(screen.getByText('admin sidebar')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'nav.closeMenu' }));
    fireEvent.click(screen.getByRole('button', { name: 'admin sidebar' }));

    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
