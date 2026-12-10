import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TopBarActions } from '#app/layouts/TopBar/TopBarActions/TopBarActions';

vi.mock('#app/layouts/TopBar/ImportCsvLink/ImportCsvLink', () => ({
  ImportCsvLink: () => <span>CSV import</span>,
}));

vi.mock('#app/layouts/TopBar/NotificationBell/NotificationBell', () => ({
  NotificationBell: () => <span>notifications</span>,
}));

vi.mock('#app/layouts/TopBar/SearchButton/SearchButton', () => ({
  SearchButton: () => <span>search</span>,
}));

vi.mock('#app/layouts/TopBar/ThemeToggle', () => ({
  ThemeToggle: () => <span>theme toggle</span>,
}));

describe('TopBarActions', () => {
  it('shows only the theme toggle in the admin area', () => {
    render(<TopBarActions isAdminArea />);

    expect(screen.getByText('theme toggle')).toBeInTheDocument();
    expect(screen.queryByText('CSV import')).not.toBeInTheDocument();
    expect(screen.queryByText('notifications')).not.toBeInTheDocument();
    expect(screen.queryByText('search')).not.toBeInTheDocument();
  });

  it('shows the regular app actions outside the admin area', () => {
    render(<TopBarActions isAdminArea={false} />);

    expect(screen.getByText('theme toggle')).toBeInTheDocument();
    expect(screen.getByText('CSV import')).toBeInTheDocument();
    expect(screen.getByText('notifications')).toBeInTheDocument();
    expect(screen.getByText('search')).toBeInTheDocument();
  });
});
