import { DeleteAccountHandler } from '@user-settings/application/commands/delete-account';
import type { UserRepository } from '@auth/domain/ports/user.repository';
import type { PasswordHasherPort } from '@auth/domain/ports/password-hasher.port';
import type { AccountDeletionRepository } from '@user-settings/application/ports/account-deletion.repository';
import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';

describe('DeleteAccountHandler', () => {
  const existingUser = new User(
    'user-1',
    'test@example.com',
    '$2b$10$hash',
    UserRole.Member,
    'ws-1',
    new Date('2026-01-01'),
  );
  const userRepo: jest.Mocked<UserRepository> = {
    save: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
    existsByEmail: jest.fn(),
    delete: jest.fn(),
  };
  const hasher: jest.Mocked<PasswordHasherPort> = {
    hash: jest.fn(),
    compare: jest.fn(),
  };
  const accountDeletionRepo: jest.Mocked<AccountDeletionRepository> = {
    deleteUserOwnedData: jest.fn(),
  };
  const handler = new DeleteAccountHandler(
    userRepo,
    hasher,
    accountDeletionRepo,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    userRepo.findById.mockResolvedValue(existingUser);
    hasher.compare.mockResolvedValue(true);
  });

  afterEach(() => jest.clearAllMocks());

  it('deletes account when password is correct', async () => {
    const result = await handler.execute({
      userId: 'user-1',
      workspaceId: 'ws-1',
      password: 'correctPassword',
    });

    expect(result).toEqual({ success: true });
    expect(hasher.compare).toHaveBeenCalledWith(
      'correctPassword',
      '$2b$10$hash',
    );
    expect(accountDeletionRepo.deleteUserOwnedData).toHaveBeenCalledWith(
      'user-1',
      'ws-1',
    );
  });

  it('throws when password is incorrect', async () => {
    hasher.compare.mockResolvedValue(false);

    await expect(
      handler.execute({
        userId: 'user-1',
        workspaceId: 'ws-1',
        password: 'wrongPassword',
      }),
    ).rejects.toThrow('Password is incorrect');
  });

  it('throws when workspace does not match user', async () => {
    await expect(
      handler.execute({
        userId: 'user-1',
        workspaceId: 'ws-OTHER',
        password: 'correctPassword',
      }),
    ).rejects.toThrow('Workspace mismatch');
  });

  it('throws when user not found', async () => {
    userRepo.findById.mockResolvedValue(undefined);

    await expect(
      handler.execute({
        userId: 'nonexistent',
        workspaceId: 'ws-1',
        password: 'pass',
      }),
    ).rejects.toThrow('User not found');
  });
});
