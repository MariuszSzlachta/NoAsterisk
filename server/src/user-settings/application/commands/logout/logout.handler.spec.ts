import { LogoutHandler } from '@user-settings/application/commands/logout';
import type { UserRepository } from '@auth/domain/ports/user.repository';
import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';

describe('LogoutHandler', () => {
  const userRepo: jest.Mocked<UserRepository> = {
    save: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
    existsByEmail: jest.fn(),
    delete: jest.fn(),
  };
  const handler = new LogoutHandler(userRepo);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('increments tokenVersion and returns success for valid userId', async () => {
    const user = new User(
      'user-1',
      'test@test.com',
      'hash',
      UserRole.Member,
      'ws-1',
      new Date(),
      undefined,
      undefined,
      0,
    );
    userRepo.findById.mockResolvedValue(user);

    const result = await handler.execute({ userId: 'user-1' });

    expect(result).toEqual({ success: true });
    expect(userRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ tokenVersion: 1 }),
    );
  });

  it('throws when userId is empty', async () => {
    await expect(handler.execute({ userId: '' })).rejects.toThrow(
      'User ID is required for logout',
    );
  });

  it('throws NotFoundException when user not found', async () => {
    userRepo.findById.mockResolvedValue(undefined);

    await expect(handler.execute({ userId: 'nonexistent' })).rejects.toThrow(
      'User not found',
    );
  });
});
