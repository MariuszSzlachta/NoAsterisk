import { InviteCode } from '@invite-codes/domain/invite-code';
import type { InviteCodeRepository } from '@invite-codes/domain/ports/invite-code.repository';
import type { PasswordHasherPort } from '@auth/domain/ports/password-hasher.port';
import type { PermissionRepository } from '@auth/domain/ports/permission.repository';
import type { TokenPort } from '@auth/domain/ports/token';
import type { UserRepository } from '@auth/domain/ports/user.repository';
import type { WorkspaceRepository } from '@workspaces/domain/ports/workspace.repository';
import type { Permission } from '@auth/domain/permission';
import type { User } from '@auth/domain/user.entity';
import type { Workspace } from '@workspaces/domain/workspace.entity';
import { REGISTRATION_CONSENT } from '@auth/application/consent/registration-consent';
import { RegisterHandler } from '@auth/application/commands/register.handler';

describe('RegisterHandler', () => {
  it('claims an invite before creating the user and assigns it afterward', async () => {
    const userRepository: jest.Mocked<UserRepository> = {
      save: jest.fn(async (user: User) => user),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findAll: jest.fn(),
      existsByEmail: jest.fn().mockResolvedValue(false),
      delete: jest.fn(),
    };
    const workspaceRepository: jest.Mocked<WorkspaceRepository> = {
      save: jest.fn(async (workspace: Workspace) => workspace),
      findById: jest.fn(),
      delete: jest.fn(),
    };
    const permissionRepository: jest.Mocked<PermissionRepository> = {
      save: jest.fn(async (permission: Permission) => permission),
      findByUserAndResource: jest.fn(),
      hasPermission: jest.fn(),
      deleteByUserId: jest.fn(),
    };
    const passwordHasher: jest.Mocked<PasswordHasherPort> = {
      hash: jest.fn().mockResolvedValue('$hashed$'),
      compare: jest.fn(),
    };
    const token: jest.Mocked<TokenPort> = {
      sign: jest.fn().mockReturnValue('access-token'),
      signRefresh: jest.fn().mockReturnValue('refresh-token'),
      verify: jest.fn(),
      verifyRefresh: jest.fn(),
    };
    const inviteCodeRepository: jest.Mocked<InviteCodeRepository> = {
      save: jest.fn(async (inviteCode: InviteCode) => inviteCode),
      findById: jest.fn(),
      findByCode: jest.fn(),
      findAll: jest.fn(),
      delete: jest.fn(),
    };
    const inviteCode = InviteCode.create({ createdBy: 'superuser-1' });
    inviteCodeRepository.findByCode.mockResolvedValue(inviteCode);
    inviteCodeRepository.findById.mockResolvedValue(inviteCode);
    const handler = new RegisterHandler(
      userRepository,
      passwordHasher,
      token,
      workspaceRepository,
      permissionRepository,
      inviteCodeRepository,
      'invite-only',
    );

    await handler.execute({
      email: 'user@example.com',
      password: 'synthetic-password',
      inviteCode: inviteCode.code,
      ...REGISTRATION_CONSENT,
    });

    const [claimSaveOrder, assignSaveOrder] =
      inviteCodeRepository.save.mock.invocationCallOrder;
    const [userSaveOrder] = userRepository.save.mock.invocationCallOrder;

    expect(claimSaveOrder ?? Number.POSITIVE_INFINITY).toBeLessThan(
      userSaveOrder ?? Number.POSITIVE_INFINITY,
    );
    expect(userSaveOrder ?? Number.POSITIVE_INFINITY).toBeLessThan(
      assignSaveOrder ?? Number.POSITIVE_INFINITY,
    );
  });
});
