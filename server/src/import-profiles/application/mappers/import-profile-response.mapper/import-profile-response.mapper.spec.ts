import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';
import { ImportProfileResponseMapper } from '@import-profiles/application/mappers/import-profile-response.mapper';

describe('ImportProfileResponseMapper', () => {
  it('projects profile fields and retains list order in the response DTO', () => {
    const strategy = AnonymizationStrategy.Hash;
    const strategyDto = 'Hash';
    const profile = new ImportProfile(
      'profile-1',
      'workspace-1',
      'Bank profile',
      [
        new ColumnMapping('Date', 'date', true),
        new ColumnMapping('Details', 'description', false),
      ],
      new ParserConfig(',', true, 'YYYY-MM-DD', 'utf-8'),
      new AnonymizationConfig(['description', 'merchant'], strategy),
      new Date('2025-01-02T03:04:05.000Z'),
      new Date('2025-02-03T04:05:06.000Z'),
    );

    const result = ImportProfileResponseMapper.toDto(profile);

    expect(result).toEqual({
      id: 'profile-1',
      workspaceId: 'workspace-1',
      name: 'Bank profile',
      columnMappings: [
        { sourceColumn: 'Date', targetField: 'date', isRequired: true },
        {
          sourceColumn: 'Details',
          targetField: 'description',
          isRequired: false,
        },
      ],
      parserConfig: {
        delimiter: ',',
        hasHeader: true,
        dateFormat: 'YYYY-MM-DD',
        encoding: 'utf-8',
      },
      anonymizationConfig: {
        fieldsToAnonymize: ['description', 'merchant'],
        strategy: strategyDto,
      },
      createdAt: '2025-01-02T03:04:05.000Z',
      updatedAt: '2025-02-03T04:05:06.000Z',
    });
  });
});
