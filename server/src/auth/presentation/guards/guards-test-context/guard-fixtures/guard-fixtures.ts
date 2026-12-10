import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from '@auth/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '@auth/presentation/guards/roles.guard';
import { PermissionGuard } from '@auth/presentation/guards/permission.guard';
import type { TokenPort } from '@auth/domain/ports/token';
import type { PermissionRepository } from '@auth/domain/ports/permission.repository';
import type { UserRepository } from '@auth/domain/ports/user.repository';
import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import type { GuardFixtures } from '@auth/presentation/guards/guards-test-context/guard-fixtures';

export const createGuardFixtures = (): GuardFixtures => {
  const token: jest.Mocked<TokenPort> = {
    sign: jest.fn(),
    signRefresh: jest.fn(),
    verify: jest.fn(),
    verifyRefresh: jest.fn(),
  };
  const reflector = Object.assign(new Reflector(), {
    getAllAndOverride: jest.fn(),
  });
  const userRepository: jest.Mocked<UserRepository> = {
    save: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
    existsByEmail: jest.fn(),
    delete: jest.fn(),
  };
  const permissionRepository: jest.Mocked<PermissionRepository> = {
    save: jest.fn(),
    findByUserAndResource: jest.fn(),
    hasPermission: jest.fn(),
    deleteByUserId: jest.fn(),
  };
  const user = new User(
    'user-1',
    'user@example.com',
    'password-hash',
    UserRole.Member,
    'ws-1',
    new Date(),
  );

  return {
    jwtAuthGuard: new JwtAuthGuard(token, reflector, userRepository),
    rolesGuard: new RolesGuard(reflector),
    permissionGuard: new PermissionGuard(reflector, permissionRepository),
    token,
    reflector,
    userRepository,
    permissionRepository,
    user,
  };
};
