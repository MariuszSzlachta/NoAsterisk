import { getJwtRefreshSecret } from '@auth/infrastructure/get-jwt-refresh-secret';

describe('getJwtRefreshSecret', () => {
  it('returns the configured refresh secret', () => {
    expect(
      getJwtRefreshSecret({ JWT_REFRESH_SECRET: 'synthetic-refresh-secret' }),
    ).toBe('synthetic-refresh-secret');
  });

  it('rejects a missing refresh secret with the established message', () => {
    expect(() => getJwtRefreshSecret({})).toThrow(
      'JWT_REFRESH_SECRET environment variable is required',
    );
  });
});
