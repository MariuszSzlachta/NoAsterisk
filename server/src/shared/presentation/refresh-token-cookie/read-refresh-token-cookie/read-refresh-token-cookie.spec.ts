import { readRefreshTokenCookie } from '@shared/presentation/refresh-token-cookie/read-refresh-token-cookie';

describe('readRefreshTokenCookie', () => {
  it('does not match cookie names that only share the refresh cookie prefix', () => {
    expect(readRefreshTokenCookie('budget_refresh_token_backup=value')).toBe(
      undefined,
    );
  });

  it('preserves an explicitly empty refresh token value', () => {
    expect(readRefreshTokenCookie('budget_refresh_token=')).toBe('');
  });
});
