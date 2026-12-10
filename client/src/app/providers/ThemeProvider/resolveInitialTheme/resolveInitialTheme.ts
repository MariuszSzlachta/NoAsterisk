import type { Theme } from '#app/providers/ThemeContext';

export const resolveInitialTheme = (
  storedTheme: string | null,
  prefersDark: boolean,
): Theme => {
  if (storedTheme === 'dark' || storedTheme === 'light') {
    return storedTheme;
  }

  return prefersDark ? 'dark' : 'light';
};
