import type { ImportProfile } from '@import-profiles/domain/import-profile.entity';

export interface ImportProfileRepository {
  save(profile: ImportProfile): Promise<ImportProfile>;
  findById(workspaceId: string, id: string): Promise<ImportProfile | undefined>;
  findByWorkspaceId(workspaceId: string): Promise<readonly ImportProfile[]>;
  findByName(
    workspaceId: string,
    name: string,
  ): Promise<ImportProfile | undefined>;
  delete(workspaceId: string, id: string): Promise<void>;
}
