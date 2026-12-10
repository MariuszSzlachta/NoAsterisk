import type { Theme } from '#app/providers/ThemeContext';
import { resolveInitialTheme } from '#app/providers/ThemeProvider/resolveInitialTheme';
import { THEME_CONFIGURATION } from '#app/providers/ThemeProvider/theme-configuration';

export const getInitialTheme = (): Theme => {
  const stored = localStorage.getItem(THEME_CONFIGURATION.storageKey);
  if (stored === 'dark' || stored === 'light') {
    return resolveInitialTheme(stored, false);
  }

  const prefersDark = window.matchMedia(
    THEME_CONFIGURATION.darkMediaQuery,
  ).matches;

  return resolveInitialTheme(stored, prefersDark);
};
