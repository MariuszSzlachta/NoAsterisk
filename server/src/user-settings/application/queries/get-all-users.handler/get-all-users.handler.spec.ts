import { GetAllUsersHandler } from '@user-settings/application/queries/get-all-users.handler';
import { UserRepository } from '@auth/domain/ports/user.repository';
import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';

describe('GetAllUsersHandler', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns mapped users in repository order', async () => {
    const users = [
      new User(
        'user-1',
        'admin@example.com',
        'synthetic-hash',
        UserRole.Superuser,
        'workspace-1',
        new Date('2026-01-15T10:00:00Z'),
        'Admin',
      ),
      new User(
        'user-2',
        'member@example.com',
        'synthetic-hash',
        UserRole.Member,
        'workspace-2',
        new Date('2026-01-16T10:00:00Z'),
        undefined,
      ),
    ];
    const userRepo: jest.Mocked<UserRepository> = {
      save: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findAll: jest.fn().mockResolvedValue(users),
      existsByEmail: jest.fn(),
      delete: jest.fn(),
    };
    const handler = new GetAllUsersHandler(userRepo);

    const result = await handler.execute();

    expect(result).toEqual([
      {
        id: 'user-1',
        email: 'admin@example.com',
        role: 'Superuser',
        workspaceId: 'workspace-1',
        createdAt: '2026-01-15T10:00:00.000Z',
        displayName: 'Admin',
      },
      {
        id: 'user-2',
        email: 'member@example.com',
        role: 'Member',
        workspaceId: 'workspace-2',
        createdAt: '2026-01-16T10:00:00.000Z',
        displayName: null,
      },
    ]);
    expect(userRepo.findAll).toHaveBeenCalledTimes(1);
  });
});
