import { Injectable, Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { ImportProfileRepository } from '@import-profiles/application/ports/import-profile.repository';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import { importProfiles } from '@shared/infrastructure/database/schema';
import { mapImportProfileRowToDomain } from '@import-profiles/infrastructure/persistence/map-import-profile-row-to-domain';
import { serializeJsonValue } from '@shared/infrastructure/serialize-json-value';

@Injectable()
export class PostgresImportProfileRepository implements ImportProfileRepository {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDatabase) {}

  async save(profile: ImportProfile): Promise<ImportProfile> {
    await this.db
      .insert(importProfiles)
      .values({
        id: profile.id,
        workspaceId: profile.workspaceId,
        name: profile.name,
        bankName: null,
        columnMapping: serializeJsonValue(profile.columnMappings),
        parserConfig: serializeJsonValue(profile.parserConfig),
        anonymizationConfig: serializeJsonValue(profile.anonymizationConfig),
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      })
      .onConflictDoUpdate({
        target: importProfiles.id,
        set: {
          name: profile.name,
          columnMapping: serializeJsonValue(profile.columnMappings),
          parserConfig: serializeJsonValue(profile.parserConfig),
          anonymizationConfig: serializeJsonValue(profile.anonymizationConfig),
          updatedAt: profile.updatedAt,
        },
      });
    return profile;
  }

  async findById(
    workspaceId: string,
    id: string,
  ): Promise<ImportProfile | undefined> {
    const rows = await this.db
      .select()
      .from(importProfiles)
      .where(
        and(
          eq(importProfiles.workspaceId, workspaceId),
          eq(importProfiles.id, id),
        ),
      );
    return mapImportProfileRowToDomain(rows[0]);
  }

  async findByWorkspaceId(
    workspaceId: string,
  ): Promise<readonly ImportProfile[]> {
    const rows = await this.db
      .select()
      .from(importProfiles)
      .where(eq(importProfiles.workspaceId, workspaceId));
    return rows
      .map((r) => mapImportProfileRowToDomain(r))
      .filter((p): p is ImportProfile => p !== undefined);
  }

  async findByName(
    workspaceId: string,
    name: string,
  ): Promise<ImportProfile | undefined> {
    const rows = await this.db
      .select()
      .from(importProfiles)
      .where(
        and(
          eq(importProfiles.workspaceId, workspaceId),
          eq(importProfiles.name, name),
        ),
      );
    return mapImportProfileRowToDomain(rows[0]);
  }

  async delete(workspaceId: string, id: string): Promise<void> {
    await this.db
      .delete(importProfiles)
      .where(
        and(
          eq(importProfiles.workspaceId, workspaceId),
          eq(importProfiles.id, id),
        ),
      );
  }
}
