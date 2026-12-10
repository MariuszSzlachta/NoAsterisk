import { drizzle } from 'drizzle-orm/node-postgres';
import { Permission } from '@auth/domain/permission';
import { PostgresPermissionRepository } from '@auth/infrastructure/postgres-permission.repository';
import * as schema from '@shared/infrastructure/database/schema';

describe('PostgresPermissionRepository', () => {
  it('inserts the permission and updates only actions on ID conflict', async () => {
    const database = drizzle.mock({ schema });
    const originalPrepareQuery = database._.session.prepareQuery.bind(
      database._.session,
    );
    const prepareQuerySpy = jest.spyOn(database._.session, 'prepareQuery');
    prepareQuerySpy.mockImplementation((...args) => {
      const preparedQuery = originalPrepareQuery(...args);
      jest
        .spyOn(preparedQuery, 'execute')
        .mockResolvedValue({ rows: [], rowCount: 1 });
      return preparedQuery;
    });
    const repository = new PostgresPermissionRepository(database);
    const permission = new Permission(
      '00000000-0000-0000-0000-000000000001',
      '00000000-0000-0000-0000-000000000002',
      'workspace',
      '00000000-0000-0000-0000-000000000003',
      ['read', 'write'],
      new Date('2026-01-01T00:00:00.000Z'),
    );

    await repository.save(permission);

    const query = prepareQuerySpy.mock.calls[0]?.[0];
    expect(query?.sql).toContain('insert into "permissions"');
    expect(query?.sql).toContain('on conflict ("id") do update set');
    expect(query?.sql).not.toContain('"user_id" =');
    expect(query?.sql).not.toContain('"resource_type" =');
    expect(query?.sql).not.toContain('"resource_id" =');
    expect(query?.sql).not.toContain('"created_at" =');
  });
});
