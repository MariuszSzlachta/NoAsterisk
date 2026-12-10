import { afterEach, describe, expect, it, vi } from 'vitest';

import { authTokens } from '#shared/api/auth-tokens';
import { attemptTokenRefresh } from '#shared/api/http-client/attempt-token-refresh';

afterEach(() => {
  authTokens.clear();
  vi.restoreAllMocks();
});

describe('attemptTokenRefresh', () => {
  it('stores the access token from a valid refresh response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ accessToken: 'refreshed-token' })),
    );

    await expect(attemptTokenRefresh('/api')).resolves.toBe(true);
    expect(authTokens.getAccessToken()).toBe('refreshed-token');
  });

  it('returns false for an unsuccessful refresh response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 401 }),
    );

    await expect(attemptTokenRefresh('/api')).resolves.toBe(false);
    expect(authTokens.getAccessToken()).toBeUndefined();
  });
});
