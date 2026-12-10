import { useCallback, useEffect, useState, type ReactNode } from 'react';

import { ThemeContext, type Theme } from '#app/providers/ThemeContext';
import { createThemeContextValue } from '#app/providers/ThemeProvider/createThemeContextValue';
import { getInitialTheme } from '#app/providers/ThemeProvider/getInitialTheme';
import { THEME_CONFIGURATION } from '#app/providers/ThemeProvider/theme-configuration';

interface ThemeProviderProps {
  readonly children: ReactNode;
}

export const ThemeProvider = ({
  children,
}: ThemeProviderProps): React.JSX.Element => {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle(THEME_CONFIGURATION.darkClass, theme === 'dark');
    root.classList.toggle(THEME_CONFIGURATION.lightClass, theme === 'light');
    localStorage.setItem(THEME_CONFIGURATION.storageKey, theme);
  }, [theme]);

  const setTheme = useCallback((nextTheme: Theme): void => {
    setThemeState(nextTheme);
  }, []);

  const toggleTheme = useCallback((): void => {
    setThemeState((previousTheme) =>
      previousTheme === 'dark' ? 'light' : 'dark',
    );
  }, []);
  const contextValue = createThemeContextValue(theme, toggleTheme, setTheme);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};
