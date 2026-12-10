import { afterEach, describe, expect, it, vi } from 'vitest';

import { authTokens } from '#shared/api/auth-tokens';
import { refreshAccessToken } from '#shared/api/http-client/refresh-access-token';

afterEach(() => {
  authTokens.clear();
  vi.restoreAllMocks();
});

describe('refreshAccessToken', () => {
  it('shares an in-flight refresh request', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(JSON.stringify({ accessToken: 'refreshed-token' })),
      );

    const refreshA = refreshAccessToken('/api');
    const refreshB = refreshAccessToken('/api');

    await expect(Promise.all([refreshA, refreshB])).resolves.toEqual([
      true,
      true,
    ]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
