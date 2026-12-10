import { importProfiles } from '@shared/infrastructure/database/schema';
import { mapImportProfileRowToDomain } from '@import-profiles/infrastructure/persistence/map-import-profile-row-to-domain';

describe('mapImportProfileRowToDomain', () => {
  it('returns undefined when the lookup found no row', () => {
    expect(mapImportProfileRowToDomain(undefined)).toBeUndefined();
  });

  it('rehydrates the persisted profile fields and configuration', () => {
    const row: typeof importProfiles.$inferSelect = {
      id: 'profile-1',
      workspaceId: 'workspace-1',
      name: 'Bank CSV',
      bankName: null,
      columnMapping: [
        { sourceColumn: 'Date', targetField: 'date', isRequired: true },
      ],
      parserConfig: {
        delimiter: ',',
        hasHeader: true,
        dateFormat: 'yyyy-MM-dd',
        encoding: 'utf-8',
      },
      anonymizationConfig: {
        fieldsToAnonymize: ['description'],
        strategy: 'Hash',
      },
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    };

    const profile = mapImportProfileRowToDomain(row);

    expect(profile).toMatchObject({
      id: row.id,
      workspaceId: row.workspaceId,
      name: row.name,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
    expect(profile?.columnMappings).toHaveLength(1);
    expect(profile?.parserConfig.delimiter).toBe(',');
    expect(profile?.anonymizationConfig.fieldsToAnonymize).toEqual([
      'description',
    ]);
  });

  it('preserves the persisted configuration error', () => {
    const row: typeof importProfiles.$inferSelect = {
      id: 'profile-1',
      workspaceId: 'workspace-1',
      name: 'Bank CSV',
      bankName: null,
      columnMapping: [],
      parserConfig: {
        delimiter: ',',
        hasHeader: true,
        dateFormat: 'yyyy-MM-dd',
        encoding: 'utf-8',
      },
      anonymizationConfig: {
        strategy: 'Hash',
      },
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    };

    expect(() => mapImportProfileRowToDomain(row)).toThrow(
      'Corrupted DB data: invalid import profile configuration',
    );
  });
});
