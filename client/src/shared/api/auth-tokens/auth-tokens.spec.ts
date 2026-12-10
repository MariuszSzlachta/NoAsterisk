import { afterEach, describe, expect, it, vi } from 'vitest';

import { authTokens } from '#shared/api/auth-tokens';

describe('authTokens', () => {
  afterEach(() => {
    authTokens.clear();
    vi.restoreAllMocks();
  });

  it('keeps the access token in memory and signals login', () => {
    const dispatchEvent = vi.spyOn(window, 'dispatchEvent');

    authTokens.setAccessToken('access-token');

    expect(authTokens.getAccessToken()).toBe('access-token');
    expect(dispatchEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'auth:login' }),
    );
  });

  it('clears the access token and signals session expiry', () => {
    const dispatchEvent = vi.spyOn(window, 'dispatchEvent');
    authTokens.setAccessToken('access-token');
    dispatchEvent.mockClear();

    authTokens.clear();

    expect(authTokens.getAccessToken()).toBeUndefined();
    expect(dispatchEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'auth:session-expired' }),
    );
  });
});
