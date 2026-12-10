import { useContext } from 'react';
import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ThemeContext } from '#app/providers/ThemeContext';

describe('ThemeContext', () => {
  it('starts without a provider value', () => {
    const { result } = renderHook(() => useContext(ThemeContext));

    expect(result.current).toBeUndefined();
  });
});
