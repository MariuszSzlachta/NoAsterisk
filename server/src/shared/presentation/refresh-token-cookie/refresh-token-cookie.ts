import type { Response } from 'express';

import { refreshTokenCookieName } from '@shared/presentation/refresh-token-cookie/refresh-token-cookie-name';
import { refreshTokenCookieOptions } from '@shared/presentation/refresh-token-cookie/refresh-token-cookie-options';
import { refreshTokenCookiePath } from '@shared/presentation/refresh-token-cookie/refresh-token-cookie-path';
import { readRefreshTokenCookie } from '@shared/presentation/refresh-token-cookie/read-refresh-token-cookie';

export const refreshTokenCookie = {
  clear: (response: Pick<Response, 'clearCookie'>): void => {
    response.clearCookie(refreshTokenCookieName, {
      path: refreshTokenCookiePath,
    });
  },
  read: readRefreshTokenCookie,
  set: (response: Pick<Response, 'cookie'>, token: string): void => {
    response.cookie(refreshTokenCookieName, token, refreshTokenCookieOptions);
  },
};
