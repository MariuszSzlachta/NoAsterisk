import { describe, expect, it, vi } from 'vitest';

import { createThemeContextValue } from '#app/providers/ThemeProvider/createThemeContextValue';

describe('createThemeContextValue', () => {
  it('keeps the active theme and action references together', () => {
    const toggleTheme = vi.fn<() => void>();
    const setTheme = vi.fn<(theme: 'light' | 'dark') => void>();

    const contextValue = createThemeContextValue('dark', toggleTheme, setTheme);

    expect(contextValue.theme).toBe('dark');
    expect(contextValue.toggleTheme).toBe(toggleTheme);
    expect(contextValue.setTheme).toBe(setTheme);
  });
});
