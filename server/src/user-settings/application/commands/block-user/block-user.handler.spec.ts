import { BlockUserHandler } from '@user-settings/application/commands/block-user';
import type { UserRepository } from '@auth/domain/ports/user.repository';
import { UserRole } from '@auth/domain/user-role.enum';
import { buildUser } from '@user-settings/application/commands/test-fixtures/build-user';

describe('BlockUserHandler', () => {
  const userRepo: jest.Mocked<UserRepository> = {
    save: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
    existsByEmail: jest.fn(),
    delete: jest.fn(),
  };
  const handler = new BlockUserHandler(userRepo);

  beforeEach(() => {
    jest.resetAllMocks();
    userRepo.save.mockImplementation((user) => Promise.resolve(user));
  });

  it('blocks a Member user', async () => {
    userRepo.findById.mockResolvedValue(buildUser());

    await handler.execute({ targetUserId: 'user-1', requesterId: 'admin-1' });

    expect(userRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ role: UserRole.Blocked }),
    );
  });

  it('unblocks a Blocked user', async () => {
    userRepo.findById.mockResolvedValue(buildUser({ role: UserRole.Blocked }));

    await handler.execute({ targetUserId: 'user-1', requesterId: 'admin-1' });

    expect(userRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ role: UserRole.Member }),
    );
  });

  it('throws when blocking self', async () => {
    await expect(
      handler.execute({ targetUserId: 'admin-1', requesterId: 'admin-1' }),
    ).rejects.toThrow('Cannot block your own account');
  });

  it('throws when user not found', async () => {
    userRepo.findById.mockResolvedValue(undefined);

    await expect(
      handler.execute({ targetUserId: 'missing', requesterId: 'admin-1' }),
    ).rejects.toThrow('User not found');
  });

  it('throws when trying to block a Superuser', async () => {
    userRepo.findById.mockResolvedValue(
      buildUser({ role: UserRole.Superuser }),
    );

    await expect(
      handler.execute({ targetUserId: 'su-1', requesterId: 'admin-1' }),
    ).rejects.toThrow('Cannot block a Superuser');
  });

  it('increments tokenVersion when blocking', async () => {
    userRepo.findById.mockResolvedValue(buildUser());

    await handler.execute({ targetUserId: 'user-1', requesterId: 'admin-1' });

    expect(userRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ tokenVersion: 1 }),
    );
  });
});
