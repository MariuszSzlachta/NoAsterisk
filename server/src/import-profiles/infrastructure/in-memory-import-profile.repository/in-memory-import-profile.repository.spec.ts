import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';
import { InMemoryImportProfileRepository } from '@import-profiles/infrastructure/in-memory-import-profile.repository';

describe('InMemoryImportProfileRepository', () => {
  it('saves profiles and finds them by workspace and id', async (): Promise<void> => {
    const repository = new InMemoryImportProfileRepository();
    const profile = ImportProfile.create({
      workspaceId: 'workspace-1',
      name: 'Bank CSV',
      columnMappings: [new ColumnMapping('Date', 'date', true)],
      parserConfig: new ParserConfig(',', true, 'yyyy-MM-dd', 'utf-8'),
      anonymizationConfig: new AnonymizationConfig(
        ['account'],
        AnonymizationStrategy.Hash,
      ),
    });
    const otherWorkspaceProfile = ImportProfile.create({
      workspaceId: 'workspace-2',
      name: 'Other bank CSV',
      columnMappings: [new ColumnMapping('Date', 'date', true)],
      parserConfig: new ParserConfig(',', true, 'yyyy-MM-dd', 'utf-8'),
      anonymizationConfig: new AnonymizationConfig(
        ['account'],
        AnonymizationStrategy.Hash,
      ),
    });

    await expect(repository.save(profile)).resolves.toBe(profile);
    await repository.save(otherWorkspaceProfile);

    await expect(repository.findById('workspace-1', profile.id)).resolves.toBe(
      profile,
    );
    await expect(
      repository.findById('workspace-2', profile.id),
    ).resolves.toBeUndefined();
    await expect(
      repository.findById('workspace-1', 'missing'),
    ).resolves.toBeUndefined();
    await expect(repository.findByWorkspaceId('workspace-1')).resolves.toEqual([
      profile,
    ]);
    await expect(repository.findByWorkspaceId('missing')).resolves.toEqual([]);
  });

  it('finds a profile by name within its workspace', async (): Promise<void> => {
    const repository = new InMemoryImportProfileRepository();
    const profile = ImportProfile.create({
      workspaceId: 'workspace-1',
      name: 'Bank CSV',
      columnMappings: [new ColumnMapping('Date', 'date', true)],
      parserConfig: new ParserConfig(',', true, 'yyyy-MM-dd', 'utf-8'),
      anonymizationConfig: new AnonymizationConfig(
        ['account'],
        AnonymizationStrategy.Hash,
      ),
    });
    await repository.save(profile);

    await expect(
      repository.findByName('workspace-1', 'Bank CSV'),
    ).resolves.toBe(profile);
    await expect(
      repository.findByName('workspace-2', 'Bank CSV'),
    ).resolves.toBeUndefined();
    await expect(
      repository.findByName('workspace-1', 'Missing'),
    ).resolves.toBeUndefined();
  });

  it('deletes only when the workspace owns the profile', async (): Promise<void> => {
    const repository = new InMemoryImportProfileRepository();
    const profile = ImportProfile.create({
      workspaceId: 'workspace-1',
      name: 'Bank CSV',
      columnMappings: [new ColumnMapping('Date', 'date', true)],
      parserConfig: new ParserConfig(',', true, 'yyyy-MM-dd', 'utf-8'),
      anonymizationConfig: new AnonymizationConfig(
        ['account'],
        AnonymizationStrategy.Hash,
      ),
    });
    await repository.save(profile);

    await repository.delete('workspace-2', profile.id);
    await expect(repository.findById('workspace-1', profile.id)).resolves.toBe(
      profile,
    );

    await repository.delete('workspace-1', profile.id);
    await expect(
      repository.findById('workspace-1', profile.id),
    ).resolves.toBeUndefined();
    await expect(
      repository.delete('workspace-1', 'missing'),
    ).resolves.toBeUndefined();
  });
});
