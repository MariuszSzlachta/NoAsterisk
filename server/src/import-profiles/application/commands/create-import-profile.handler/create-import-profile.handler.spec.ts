import { buildRepo } from '@import-profiles/application/commands/test-fixtures/build-repo';
import { buildProfile } from '@import-profiles/application/commands/test-fixtures/build-profile';
import { columnMappingsRaw } from '@import-profiles/application/commands/test-fixtures/column-mappings-raw';
import { parserConfigRaw } from '@import-profiles/application/commands/test-fixtures/parser-config-raw';
import { anonymizationConfigRaw } from '@import-profiles/application/commands/test-fixtures/anonymization-config-raw';
import { DomainError } from '@budget/domain';
import { CreateImportProfileHandler } from '@import-profiles/application/commands/create-import-profile.handler';
import { ImportProfileRepository } from '@import-profiles/application/ports/import-profile.repository';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';

describe('CreateImportProfileHandler', () => {
  afterEach(() => jest.clearAllMocks());

  it('creates profile and returns DTO', async () => {
    const repo: jest.Mocked<ImportProfileRepository> = {
      save: jest.fn().mockImplementation((profile) => Promise.resolve(profile)),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findByName: jest.fn().mockResolvedValue(undefined),
      delete: jest.fn(),
    };
    const handler = new CreateImportProfileHandler(repo);

    const result = await handler.execute({
      workspaceId: 'ws-1',
      name: 'My Bank',
      columnMappings: [
        { sourceColumn: 'date', targetField: 'date', isRequired: true },
        { sourceColumn: 'amount', targetField: 'amount', isRequired: true },
      ],
      parserConfig: {
        delimiter: ',',
        hasHeader: true,
        dateFormat: 'YYYY-MM-DD',
        encoding: 'UTF-8',
      },
      anonymizationConfig: {
        fieldsToAnonymize: ['title'],
        strategy: AnonymizationStrategy.Hash,
      },
    });

    expect(result.name).toBe('My Bank');
    expect(result.columnMappings).toHaveLength(2);
    expect(result.anonymizationConfig.strategy).toBe('Hash');
    expect(repo.save).toHaveBeenCalled();
  });

  it('throws DomainError when name already exists', async () => {
    const repo = buildRepo();
    repo.findByName.mockResolvedValue(buildProfile());
    const handler = new CreateImportProfileHandler(repo);

    await expect(
      handler.execute({
        workspaceId: 'ws-1',
        name: 'My Bank',
        columnMappings: columnMappingsRaw,
        parserConfig: parserConfigRaw,
        anonymizationConfig: anonymizationConfigRaw,
      }),
    ).rejects.toThrow(DomainError);
  });
});
