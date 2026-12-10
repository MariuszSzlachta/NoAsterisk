import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useTheme } from '#app/providers/useTheme';

describe('useTheme', () => {
  it('throws when rendered outside ThemeProvider', () => {
    expect(() => renderHook(() => useTheme())).toThrow(
      'useTheme must be used within ThemeProvider',
    );
  });
});
