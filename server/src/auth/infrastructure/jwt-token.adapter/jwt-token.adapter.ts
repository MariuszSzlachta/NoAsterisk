import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type {
  TokenClaims,
  TokenPayload,
  TokenPort,
} from '@auth/domain/ports/token';
import { getJwtRefreshSecret } from '@auth/infrastructure/get-jwt-refresh-secret';

@Injectable()
export class JwtTokenAdapter implements TokenPort {
  constructor(private readonly jwtService: JwtService) {}

  sign(payload: TokenPayload): string {
    return this.jwtService.sign(payload, { expiresIn: '15m' });
  }

  signRefresh(payload: TokenPayload): string {
    const secret = getJwtRefreshSecret(process.env);
    return this.jwtService.sign(payload, { secret, expiresIn: '7d' });
  }

  verify(token: string): TokenClaims | undefined {
    try {
      return this.jwtService.verify<TokenClaims>(token);
    } catch {
      return undefined;
    }
  }

  verifyRefresh(token: string): TokenClaims | undefined {
    try {
      const secret = getJwtRefreshSecret(process.env);
      return this.jwtService.verify<TokenClaims>(token, { secret });
    } catch {
      return undefined;
    }
  }
}
