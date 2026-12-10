import type { CookieOptions } from 'express';
import { refreshTokenCookiePath } from '@shared/presentation/refresh-token-cookie/refresh-token-cookie-path';

export const refreshTokenCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: refreshTokenCookiePath,
};
