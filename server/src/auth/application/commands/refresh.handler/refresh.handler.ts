import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import { TOKEN_PORT } from '@auth/domain/ports/token';
import type { TokenPayload, TokenPort } from '@auth/domain/ports/token';
import {
  USER_REPOSITORY,
  UserRepository,
} from '@auth/domain/ports/user.repository';
import type { RefreshResult } from '@auth/application/commands/refresh.handler/types';
import { parseTokenPayload } from '@auth/domain/token-payload';

@Injectable()
export class RefreshHandler {
  constructor(
    @Inject(TOKEN_PORT) private readonly token: TokenPort,
    @Inject(USER_REPOSITORY) private readonly userRepo: UserRepository,
  ) {}

  async execute(refreshToken: string): Promise<RefreshResult> {
    const payload = this.token.verifyRefresh(refreshToken);
    const validatedPayload = parseTokenPayload(payload);
    if (validatedPayload === undefined) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.userRepo.findById(validatedPayload.sub);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (validatedPayload.tokenVersion !== user.tokenVersion) {
      throw new UnauthorizedException('Token has been revoked');
    }

    const rotatedUser = user.incrementTokenVersion();
    await this.userRepo.save(rotatedUser);

    const tokenPayload: TokenPayload = {
      sub: rotatedUser.id,
      workspaceId: rotatedUser.workspaceId,
      role: rotatedUser.role,
      tokenVersion: rotatedUser.tokenVersion,
      ...(validatedPayload.authTime === undefined
        ? {}
        : { authTime: validatedPayload.authTime }),
      ...(validatedPayload.amr === undefined
        ? {}
        : { amr: validatedPayload.amr }),
    };

    return {
      accessToken: this.token.sign(tokenPayload),
      refreshToken: this.token.signRefresh(tokenPayload),
    };
  }
}
