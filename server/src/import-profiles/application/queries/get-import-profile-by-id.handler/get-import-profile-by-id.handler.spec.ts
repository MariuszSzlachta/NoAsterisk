import { GetImportProfileByIdHandler } from '@import-profiles/application/queries/get-import-profile-by-id.handler';
import { ImportProfileRepository } from '@import-profiles/application/ports/import-profile.repository';
import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';

describe('GetImportProfileByIdHandler', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns mapped profile when found', async () => {
    const profile = new ImportProfile(
      'profile-1',
      'ws-1',
      'My Bank',
      [new ColumnMapping('date', 'date', true)],
      new ParserConfig(',', true, 'YYYY-MM-DD', 'UTF-8'),
      new AnonymizationConfig(['title'], AnonymizationStrategy.Hash),
      new Date('2026-06-01'),
      new Date('2026-06-01'),
    );
    const repo: jest.Mocked<ImportProfileRepository> = {
      save: jest.fn(),
      findById: jest.fn().mockResolvedValue(profile),
      findByWorkspaceId: jest.fn(),
      findByName: jest.fn(),
      delete: jest.fn(),
    };
    const handler = new GetImportProfileByIdHandler(repo);

    const result = await handler.execute('ws-1', 'profile-1');

    expect(result?.id).toBe('profile-1');
    expect(result?.name).toBe('My Bank');
    expect(repo.findById).toHaveBeenCalledWith('ws-1', 'profile-1');
  });

  it('returns undefined when profile is not found', async () => {
    const repo: jest.Mocked<ImportProfileRepository> = {
      save: jest.fn(),
      findById: jest.fn().mockResolvedValue(undefined),
      findByWorkspaceId: jest.fn(),
      findByName: jest.fn(),
      delete: jest.fn(),
    };
    const handler = new GetImportProfileByIdHandler(repo);

    await expect(
      handler.execute('ws-1', 'missing-profile'),
    ).resolves.toBeUndefined();
  });
});
