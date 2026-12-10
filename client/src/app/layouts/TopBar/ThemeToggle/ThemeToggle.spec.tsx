import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ThemeToggle } from '#app/layouts/TopBar/ThemeToggle/ThemeToggle';

const mocks = vi.hoisted(() => ({
  useTheme: vi.fn<
    () => {
      readonly theme: 'light' | 'dark';
      readonly toggleTheme: () => void;
    }
  >(),
  toggleTheme: vi.fn<() => void>(),
}));

vi.mock('#app/providers/useTheme', () => ({ useTheme: mocks.useTheme }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const themeCases: ReadonlyArray<readonly ['light' | 'dark', string]> = [
  ['light', 'topbar.themeDark'],
  ['dark', 'topbar.themeLight'],
];

describe('ThemeToggle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each(themeCases)('shows the %s theme action', (theme, label) => {
    mocks.useTheme.mockReturnValue({ theme, toggleTheme: mocks.toggleTheme });

    render(<ThemeToggle />);

    expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
  });

  it('toggles the theme when activated', () => {
    mocks.useTheme.mockReturnValue({
      theme: 'light',
      toggleTheme: mocks.toggleTheme,
    });

    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole('button', { name: 'topbar.themeDark' }));

    expect(mocks.toggleTheme).toHaveBeenCalledOnce();
  });
});
