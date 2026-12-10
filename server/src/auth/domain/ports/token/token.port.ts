import type { TokenClaims, TokenPayload } from '@auth/domain/ports/token/types';

export interface TokenPort {
  sign(payload: TokenPayload): string;
  signRefresh(payload: TokenPayload): string;
  verify(token: string): TokenClaims | undefined;
  verifyRefresh(token: string): TokenClaims | undefined;
}
