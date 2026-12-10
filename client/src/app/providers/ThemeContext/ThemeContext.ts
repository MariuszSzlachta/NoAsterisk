import { createContext } from 'react';

import type { ThemeContextValue } from '#app/providers/ThemeContext/types';

export const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined,
);
