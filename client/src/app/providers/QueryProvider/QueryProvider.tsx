import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';

import { queryClient } from '#app/providers/QueryProvider/query-client';

interface QueryProviderProps {
  readonly children: ReactNode;
}

export const QueryProvider = ({
  children,
}: QueryProviderProps): React.JSX.Element => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);
