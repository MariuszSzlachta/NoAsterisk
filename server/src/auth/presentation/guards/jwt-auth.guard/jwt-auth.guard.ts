import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TOKEN_PORT, TokenPort } from '@auth/domain/ports/token';
import {
  USER_REPOSITORY,
  UserRepository,
} from '@auth/domain/ports/user.repository';
import { UserRole } from '@auth/domain/user-role.enum';
import { IS_PUBLIC_KEY } from '@auth/presentation/decorators/public.decorator';
import { CurrentUserPayload } from '@auth/presentation/decorators/current-user.decorator';
import { parseTokenPayload } from '@auth/domain/token-payload';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(TOKEN_PORT) private readonly token: TokenPort,
    private readonly reflector: Reflector,
    @Inject(USER_REPOSITORY) private readonly userRepo: UserRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      readonly headers: Record<string, string | undefined>;
      readonly user?: CurrentUserPayload;
    }>();
    const authHeader = request.headers['authorization'];

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Missing or invalid Authorization header',
      );
    }

    const jwt = authHeader.slice(7);
    const payload = this.token.verify(jwt);

    const validatedPayload = parseTokenPayload(payload);
    if (validatedPayload === undefined) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const user = await this.userRepo.findById(validatedPayload.sub);

    if (!user) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (user.role === UserRole.Blocked) {
      throw new UnauthorizedException('Account is blocked');
    }

    if (validatedPayload.tokenVersion !== user.tokenVersion) {
      throw new UnauthorizedException('Token has been revoked');
    }

    // Nest's shared request carries the authenticated principal to downstream handlers.
    Object.assign(request, {
      user: {
        userId: user.id,
        workspaceId: user.workspaceId,
        role: user.role,
        authTime: validatedPayload.authTime,
        amr: validatedPayload.amr,
        vaultUnlockGrant: validatedPayload.vaultUnlockGrant,
      },
    });

    return true;
  }
}
