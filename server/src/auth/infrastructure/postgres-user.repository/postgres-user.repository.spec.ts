import { drizzle } from 'drizzle-orm/node-postgres';
import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import { DEFAULT_PREFERENCES } from '@auth/domain/user-preferences.vo';
import { PostgresUserRepository } from '@auth/infrastructure/postgres-user.repository';
import * as schema from '@shared/infrastructure/database/schema';

describe('PostgresUserRepository', () => {
  it('inserts the user and updates only mutable columns on ID conflict', async () => {
    const database = drizzle.mock({ schema });
    const prepareQuerySpy = jest.spyOn(database._.session, 'prepareQuery');
    const originalPrepareQuery = database._.session.prepareQuery.bind(
      database._.session,
    );
    prepareQuerySpy.mockImplementation((...args) => {
      const preparedQuery = originalPrepareQuery(...args);
      jest
        .spyOn(preparedQuery, 'execute')
        .mockResolvedValue({ rows: [], rowCount: 1 });
      return preparedQuery;
    });
    const repository = new PostgresUserRepository(database);
    const user = new User(
      'user-1',
      'member@example.com',
      'synthetic-password-hash',
      UserRole.Member,
      'workspace-1',
      new Date('2026-01-01T00:00:00.000Z'),
      'Member',
      DEFAULT_PREFERENCES,
      2,
      'privacy-alpha-1',
      'terms-alpha-1',
    );

    await repository.save(user);

    const query = prepareQuerySpy.mock.calls[0]?.[0];
    expect(query?.sql).toContain('insert into "users"');
    expect(query?.sql).toContain('on conflict ("id") do update set');
    expect(query?.sql).not.toContain('"workspace_id" =');
    expect(query?.sql).not.toContain('"created_at" =');
  });
});
