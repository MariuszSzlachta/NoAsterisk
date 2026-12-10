import type { PermissionGuard } from '@auth/presentation/guards/permission.guard';
import type { RolesGuard } from '@auth/presentation/guards/roles.guard';
import type { JwtAuthGuard } from '@auth/presentation/guards/jwt-auth.guard';
import type { TokenPort } from '@auth/domain/ports/token';
import type { PermissionRepository } from '@auth/domain/ports/permission.repository';
import type { UserRepository } from '@auth/domain/ports/user.repository';
import type { User } from '@auth/domain/user.entity';
import type { Reflector } from '@nestjs/core';

export interface GuardFixtures {
  readonly jwtAuthGuard: JwtAuthGuard;
  readonly rolesGuard: RolesGuard;
  readonly permissionGuard: PermissionGuard;
  readonly token: jest.Mocked<TokenPort>;
  readonly reflector: Reflector & { readonly getAllAndOverride: jest.Mock };
  readonly userRepository: jest.Mocked<UserRepository>;
  readonly permissionRepository: jest.Mocked<PermissionRepository>;
  readonly user: User;
}
