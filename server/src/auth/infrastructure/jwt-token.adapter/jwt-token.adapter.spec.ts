import { JwtService } from '@nestjs/jwt';
import type { TokenPayload } from '@auth/domain/ports/token';
import { JwtTokenAdapter } from '@auth/infrastructure/jwt-token.adapter';

describe('JwtTokenAdapter', () => {
  const jwtService = new JwtService({ secret: 'synthetic-access-secret' });
  const adapter = new JwtTokenAdapter(jwtService);
  const payload: TokenPayload = {
    sub: 'user-1',
    workspaceId: 'workspace-1',
    role: 'Member',
    tokenVersion: 2,
    authTime: 1767323045,
    amr: 'password',
    vaultUnlockGrant: 'synthetic-vault-unlock-grant',
  };

  it('signs access tokens with the configured access lifetime and verifies claims', () => {
    const accessToken = adapter.sign(payload);
    const accessClaims = adapter.verify(accessToken);

    expect(accessClaims).toMatchObject(payload);
    const issuedAt = accessClaims?.['iat'];
    const expiresAt = accessClaims?.['exp'];

    if (typeof issuedAt !== 'number' || typeof expiresAt !== 'number') {
      throw new Error('Expected access token timestamps');
    }

    expect(expiresAt - issuedAt).toBe(15 * 60);
  });

  it('signs refresh tokens with the refresh secret and seven-day lifetime', () => {
    const refreshToken = adapter.signRefresh(payload);
    const refreshClaims = adapter.verifyRefresh(refreshToken);

    expect(refreshClaims).toMatchObject(payload);
    expect(adapter.verify(refreshToken)).toBeUndefined();
    const issuedAt = refreshClaims?.['iat'];
    const expiresAt = refreshClaims?.['exp'];

    if (typeof issuedAt !== 'number' || typeof expiresAt !== 'number') {
      throw new Error('Expected refresh token timestamps');
    }

    expect(expiresAt - issuedAt).toBe(7 * 24 * 60 * 60);
  });

  it('returns undefined for malformed access and refresh tokens', () => {
    expect(adapter.verify('malformed-access-token')).toBeUndefined();
    expect(adapter.verifyRefresh('malformed-refresh-token')).toBeUndefined();
  });
});
