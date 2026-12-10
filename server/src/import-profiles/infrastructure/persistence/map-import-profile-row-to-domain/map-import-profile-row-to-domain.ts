import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { parseImportProfileValueObjects } from '@import-profiles/infrastructure/persistence/parse-import-profile-value-objects';
import { importProfiles } from '@shared/infrastructure/database/schema';

export const mapImportProfileRowToDomain = (
  row: typeof importProfiles.$inferSelect | undefined,
): ImportProfile | undefined => {
  if (!row) {
    return undefined;
  }

  const valueObjects = parseImportProfileValueObjects(
    row.columnMapping,
    row.parserConfig,
    row.anonymizationConfig,
  );
  return new ImportProfile(
    row.id,
    row.workspaceId,
    row.name,
    valueObjects.columnMappings,
    valueObjects.parserConfig,
    valueObjects.anonymizationConfig,
    row.createdAt,
    row.updatedAt,
  );
};
