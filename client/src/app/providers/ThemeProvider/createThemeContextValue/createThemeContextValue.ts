import type { Theme, ThemeContextValue } from '#app/providers/ThemeContext';

export const createThemeContextValue = (
  theme: Theme,
  toggleTheme: () => void,
  setTheme: (theme: Theme) => void,
): ThemeContextValue => ({ theme, toggleTheme, setTheme });
