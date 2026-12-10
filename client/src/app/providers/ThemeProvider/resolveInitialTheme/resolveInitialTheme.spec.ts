import { describe, expect, it } from 'vitest';

import { resolveInitialTheme } from '#app/providers/ThemeProvider/resolveInitialTheme';

describe('resolveInitialTheme', () => {
  it('prefers a supported stored theme to the system preference', () => {
    expect(resolveInitialTheme('light', true)).toBe('light');
    expect(resolveInitialTheme('dark', false)).toBe('dark');
  });

  it('falls back to the system preference for absent or unsupported storage', () => {
    expect(resolveInitialTheme(null, true)).toBe('dark');
    expect(resolveInitialTheme('unsupported', false)).toBe('light');
  });
});
