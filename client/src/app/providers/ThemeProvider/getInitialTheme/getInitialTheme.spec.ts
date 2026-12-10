import { afterEach, describe, expect, it } from 'vitest';

import { getInitialTheme } from '#app/providers/ThemeProvider/getInitialTheme';
import { THEME_CONFIGURATION } from '#app/providers/ThemeProvider/theme-configuration';

describe('getInitialTheme', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('uses a stored supported theme before checking system preference', () => {
    localStorage.setItem(THEME_CONFIGURATION.storageKey, 'dark');

    expect(getInitialTheme()).toBe('dark');
  });
});
