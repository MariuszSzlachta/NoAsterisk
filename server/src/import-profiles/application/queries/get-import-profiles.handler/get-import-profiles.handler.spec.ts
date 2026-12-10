import { GetImportProfilesHandler } from '@import-profiles/application/queries/get-import-profiles.handler';
import { ImportProfileRepository } from '@import-profiles/application/ports/import-profile.repository';
import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';

describe('GetImportProfilesHandler', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns mapped profiles for workspace in repository order', async () => {
    const firstProfile = new ImportProfile(
      'profile-1',
      'ws-1',
      'My Bank',
      [new ColumnMapping('date', 'date', true)],
      new ParserConfig(',', true, 'YYYY-MM-DD', 'UTF-8'),
      new AnonymizationConfig(['title'], AnonymizationStrategy.Hash),
      new Date('2026-06-01'),
      new Date('2026-06-01'),
    );
    const secondProfile = new ImportProfile(
      'profile-2',
      'ws-1',
      'Other Bank',
      [new ColumnMapping('date', 'date', true)],
      new ParserConfig(',', true, 'YYYY-MM-DD', 'UTF-8'),
      new AnonymizationConfig(['title'], AnonymizationStrategy.Hash),
      new Date('2026-06-01'),
      new Date('2026-06-01'),
    );
    const repo: jest.Mocked<ImportProfileRepository> = {
      save: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest
        .fn()
        .mockResolvedValue([firstProfile, secondProfile]),
      findByName: jest.fn(),
      delete: jest.fn(),
    };
    const handler = new GetImportProfilesHandler(repo);

    const result = await handler.execute('ws-1');

    expect(result).toHaveLength(2);
    expect(result[0]?.name).toBe('My Bank');
    expect(result[1]?.name).toBe('Other Bank');
    expect(repo.findByWorkspaceId).toHaveBeenCalledWith('ws-1');
  });
});
