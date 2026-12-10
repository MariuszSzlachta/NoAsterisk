import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { NotificationBell } from '#app/layouts/TopBar/NotificationBell/NotificationBell';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('NotificationBell', () => {
  it('exposes an accessible name for notifications', () => {
    render(<NotificationBell />);

    expect(
      screen.getByRole('button', { name: 'topbar.notifications' }),
    ).toBeInTheDocument();
  });
});
