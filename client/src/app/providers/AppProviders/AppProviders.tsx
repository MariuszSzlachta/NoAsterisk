import type { ReactNode } from 'react';

import { PersistenceProvider } from '#app/providers/PersistenceProvider';
import { QueryProvider } from '#app/providers/QueryProvider';
import { ThemeProvider } from '#app/providers/ThemeProvider';

interface AppProvidersProps {
  readonly children: ReactNode;
}

export const AppProviders = ({
  children,
}: AppProvidersProps): React.JSX.Element => (
  <ThemeProvider>
    <PersistenceProvider>
      <QueryProvider>{children}</QueryProvider>
    </PersistenceProvider>
  </ThemeProvider>
);
