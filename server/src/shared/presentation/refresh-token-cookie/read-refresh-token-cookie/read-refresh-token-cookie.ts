import { refreshTokenCookieName } from '@shared/presentation/refresh-token-cookie/refresh-token-cookie-name';

export const readRefreshTokenCookie = (
  cookieHeader: string | undefined,
): string | undefined =>
  cookieHeader
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${refreshTokenCookieName}=`))
    ?.slice(refreshTokenCookieName.length + 1);
