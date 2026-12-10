import { drizzle } from 'drizzle-orm/node-postgres';
import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';
import { PostgresImportProfileRepository } from '@import-profiles/infrastructure/postgres-import-profile.repository';
import * as schema from '@shared/infrastructure/database/schema';

describe('PostgresImportProfileRepository', () => {
  it('inserts a profile and updates only its mutable fields on ID conflict', async () => {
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
    const repository = new PostgresImportProfileRepository(database);
    const profile = new ImportProfile(
      'profile-1',
      'workspace-1',
      'Bank CSV',
      [new ColumnMapping('Date', 'date', true)],
      new ParserConfig(',', true, 'yyyy-MM-dd', 'utf-8'),
      new AnonymizationConfig(['description'], AnonymizationStrategy.Hash),
      new Date('2026-01-01T00:00:00.000Z'),
      new Date('2026-01-02T00:00:00.000Z'),
    );

    await expect(repository.save(profile)).resolves.toBe(profile);

    const query = prepareQuerySpy.mock.calls[0]?.[0];
    expect(query?.sql).toContain('insert into "import_profiles"');
    expect(query?.sql).toContain('on conflict ("id") do update set');
    expect(query?.sql).not.toContain('"workspace_id" =');
    expect(query?.sql).not.toContain('"created_at" =');
  });
});
