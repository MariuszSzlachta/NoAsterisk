import { describe, expect, it } from 'vitest';

import { queryClient } from '#app/providers/QueryProvider/query-client';

describe('queryClient', () => {
  it('uses the application query and mutation defaults', () => {
    const options = queryClient.getDefaultOptions();

    expect(options.queries).toMatchObject({
      staleTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    });
    expect(options.mutations).toMatchObject({ retry: 0 });
  });
});
