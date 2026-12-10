import { afterEach, describe, expect, it } from 'vitest';

import { getAuthenticated } from '#app/routing/useAuthBootstrap/get-authenticated';
import { authTokens } from '#shared/api/auth-tokens';

afterEach(() => {
  authTokens.clear();
});

describe('getAuthenticated', () => {
  it('returns false when no access token is available', () => {
    expect(getAuthenticated()).toBe(false);
  });

  it('returns true when an access token is available', () => {
    authTokens.setAccessToken('access-token');

    expect(getAuthenticated()).toBe(true);
  });
});
