import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';
import { PostgresImportProfileRepository } from '@import-profiles/infrastructure/postgres-import-profile.repository';
import * as schema from '@shared/infrastructure/database/schema';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';

describe('PostgresImportProfileRepository integration', () => {
  it('saves, upserts, finds by ID, workspace and name, and deletes within workspace scope', async () => {
    const connection = await createPostgresTestConnection();
    const { database, pool } = connection;
    const workspaceId = randomUUID();
    const otherWorkspaceId = randomUUID();
    const profileId = randomUUID();
    const createdAt = new Date('2026-02-01T10:00:00.000Z');
    const buildProfile = (name: string, updatedAt: Date): ImportProfile =>
      new ImportProfile(
        profileId,
        workspaceId,
        name,
        [new ColumnMapping('Date', 'date', true)],
        new ParserConfig(',', true, 'yyyy-MM-dd', 'utf-8'),
        new AnonymizationConfig([], AnonymizationStrategy.Hash),
        createdAt,
        updatedAt,
      );

    try {
      await database.insert(schema.workspaces).values([
        { id: workspaceId, name: 'Import profile integration', createdAt },
        {
          id: otherWorkspaceId,
          name: 'Other import profile integration',
          createdAt,
        },
      ]);
      const repository = new PostgresImportProfileRepository(database);
      const originalProfile = buildProfile('Original', createdAt);
      await repository.save(originalProfile);

      await expect(
        repository.findById(workspaceId, profileId),
      ).resolves.toEqual(originalProfile);
      await expect(
        repository.findById(otherWorkspaceId, profileId),
      ).resolves.toBeUndefined();
      await expect(
        repository.findByName(workspaceId, 'Original'),
      ).resolves.toEqual(originalProfile);
      await expect(repository.findByWorkspaceId(workspaceId)).resolves.toEqual([
        originalProfile,
      ]);
      await expect(
        repository.findByWorkspaceId(otherWorkspaceId),
      ).resolves.toEqual([]);

      const updatedProfile = buildProfile(
        'Updated',
        new Date('2026-02-02T10:00:00.000Z'),
      );
      await repository.save(updatedProfile);
      await expect(
        repository.findByName(workspaceId, 'Updated'),
      ).resolves.toEqual(updatedProfile);
      await expect(
        repository.findByName(workspaceId, 'Original'),
      ).resolves.toBeUndefined();

      await repository.delete(otherWorkspaceId, profileId);
      await expect(
        repository.findById(workspaceId, profileId),
      ).resolves.toEqual(updatedProfile);
      await repository.delete(workspaceId, profileId);
      await expect(
        repository.findById(workspaceId, profileId),
      ).resolves.toBeUndefined();
    } finally {
      await database
        .delete(schema.importProfiles)
        .where(eq(schema.importProfiles.id, profileId));
      await database
        .delete(schema.workspaces)
        .where(eq(schema.workspaces.id, workspaceId));
      await database
        .delete(schema.workspaces)
        .where(eq(schema.workspaces.id, otherWorkspaceId));
      await pool.end();
    }
  });
});
