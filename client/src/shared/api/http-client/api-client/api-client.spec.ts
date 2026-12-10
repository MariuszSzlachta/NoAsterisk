import { afterEach, describe, expect, it, vi } from 'vitest';

import { authTokens } from '#shared/api/auth-tokens';
import { apiClient } from '#shared/api/http-client/api-client';

afterEach(() => {
  authTokens.clear();
  vi.restoreAllMocks();
});

describe('apiClient', () => {
  it('reads the current access token when sending a request', async () => {
    authTokens.setAccessToken('current-token');
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ ready: true })));

    await apiClient.get('/resource');

    const request = fetch.mock.calls[0]?.[1];
    expect(request?.headers).toEqual({
      'Content-Type': 'application/json',
      Authorization: 'Bearer current-token',
    });
  });
});
