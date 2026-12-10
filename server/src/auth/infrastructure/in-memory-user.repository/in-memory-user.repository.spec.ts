import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import { InMemoryUserRepository } from '@auth/infrastructure/in-memory-user.repository';

describe('InMemoryUserRepository', () => {
  it('saves and retrieves a user by ID, returning undefined for an unknown ID', async () => {
    const repository = new InMemoryUserRepository();
    const user = User.create({
      email: 'member@example.com',
      passwordHash: 'synthetic-password-hash',
      role: UserRole.Member,
      workspaceId: 'workspace-1',
    });

    await expect(repository.save(user)).resolves.toBe(user);
    await expect(repository.findById(user.id)).resolves.toBe(user);
    await expect(repository.findById('unknown-user')).resolves.toBeUndefined();
  });

  it('finds users by exact email and reports whether an email exists', async () => {
    const repository = new InMemoryUserRepository();
    const user = User.create({
      email: 'member@example.com',
      passwordHash: 'synthetic-password-hash',
      role: UserRole.Member,
      workspaceId: 'workspace-1',
    });
    await repository.save(user);

    await expect(repository.findByEmail(user.email)).resolves.toBe(user);
    await expect(repository.findByEmail('unknown@example.com')).resolves.toBe(
      undefined,
    );
    await expect(repository.existsByEmail(user.email)).resolves.toBe(true);
    await expect(repository.existsByEmail('unknown@example.com')).resolves.toBe(
      false,
    );
  });

  it('returns an insertion-ordered snapshot of all users', async () => {
    const repository = new InMemoryUserRepository();
    const firstUser = User.create({
      email: 'first@example.com',
      passwordHash: 'synthetic-password-hash',
      role: UserRole.Member,
      workspaceId: 'workspace-1',
    });
    const secondUser = User.create({
      email: 'second@example.com',
      passwordHash: 'synthetic-password-hash',
      role: UserRole.Member,
      workspaceId: 'workspace-1',
    });
    await repository.save(firstUser);
    await repository.save(secondUser);

    const snapshot = await repository.findAll();

    expect(snapshot).toEqual([firstUser, secondUser]);
    await repository.save(
      User.create({
        email: 'third@example.com',
        passwordHash: 'synthetic-password-hash',
        role: UserRole.Member,
        workspaceId: 'workspace-1',
      }),
    );
    expect(snapshot).toHaveLength(2);
  });

  it('deletes a user by ID and clears the repository', async () => {
    const repository = new InMemoryUserRepository();
    const user = User.create({
      email: 'member@example.com',
      passwordHash: 'synthetic-password-hash',
      role: UserRole.Member,
      workspaceId: 'workspace-1',
    });
    await repository.save(user);

    await repository.delete(user.id);

    await expect(repository.findById(user.id)).resolves.toBeUndefined();
    await repository.save(user);
    repository.clear();
    await expect(repository.findAll()).resolves.toEqual([]);
  });
});
