import { describe, expect, it } from 'vitest';

import { isAccessTokenResponse } from '#shared/api/http-client/is-access-token-response';

describe('isAccessTokenResponse', () => {
  it('accepts a JSON object with a string access token', () => {
    expect(isAccessTokenResponse({ accessToken: 'access-token' })).toBe(true);
  });

  it.each([null, [], { accessToken: 1 }, { accessToken: null }])(
    'rejects invalid token payloads',
    (value) => {
      expect(isAccessTokenResponse(value)).toBe(false);
    },
  );
});
