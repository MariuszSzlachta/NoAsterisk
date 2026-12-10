import { DetectImportProfileHandler } from '@import-profiles/application/queries/detect-import-profile.handler';
import { ImportProfileRepository } from '@import-profiles/application/ports/import-profile.repository';
import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';

describe('DetectImportProfileHandler', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns matching profile when headers match', async () => {
    const profile = new ImportProfile(
      'profile-1',
      'ws-1',
      'Bank A',
      [
        new ColumnMapping('date', 'date', true),
        new ColumnMapping('amount', 'amount', true),
        new ColumnMapping('note', 'description', false),
      ],
      new ParserConfig(',', true, 'YYYY-MM-DD', 'UTF-8'),
      new AnonymizationConfig(['title'], AnonymizationStrategy.Hash),
      new Date('2026-06-01'),
      new Date('2026-06-01'),
    );
    const repo: jest.Mocked<ImportProfileRepository> = {
      save: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn().mockResolvedValue([profile]),
      findByName: jest.fn(),
      delete: jest.fn(),
    };
    const handler = new DetectImportProfileHandler(repo);

    const result = await handler.execute({
      workspaceId: 'ws-1',
      headers: ['date', 'amount', 'note'],
    });

    expect(result).toBeDefined();
    if (!result) {
      throw new Error('Expected matching profile');
    }

    expect(result.id).toBe('profile-1');
    expect(result.name).toBe('Bank A');
  });

  it('returns undefined when no profile matches', async () => {
    const profile = new ImportProfile(
      'profile-1',
      'ws-1',
      'Bank A',
      [
        new ColumnMapping('date', 'date', true),
        new ColumnMapping('amount', 'amount', true),
        new ColumnMapping('note', 'description', false),
      ],
      new ParserConfig(',', true, 'YYYY-MM-DD', 'UTF-8'),
      new AnonymizationConfig(['title'], AnonymizationStrategy.Hash),
      new Date('2026-06-01'),
      new Date('2026-06-01'),
    );
    const repo: jest.Mocked<ImportProfileRepository> = {
      save: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn().mockResolvedValue([profile]),
      findByName: jest.fn(),
      delete: jest.fn(),
    };
    const handler = new DetectImportProfileHandler(repo);

    const result = await handler.execute({
      workspaceId: 'ws-1',
      headers: ['foo', 'bar'],
    });

    expect(result).toBeUndefined();
  });

  it('returns first match when multiple profiles match', async () => {
    const firstProfile = new ImportProfile(
      'p-1',
      'ws-1',
      'First',
      [
        new ColumnMapping('date', 'date', true),
        new ColumnMapping('amount', 'amount', true),
        new ColumnMapping('note', 'description', false),
      ],
      new ParserConfig(',', true, 'YYYY-MM-DD', 'UTF-8'),
      new AnonymizationConfig(['title'], AnonymizationStrategy.Hash),
      new Date('2026-06-01'),
      new Date('2026-06-01'),
    );
    const secondProfile = new ImportProfile(
      'p-2',
      'ws-1',
      'Second',
      [
        new ColumnMapping('date', 'date', true),
        new ColumnMapping('amount', 'amount', true),
        new ColumnMapping('note', 'description', false),
      ],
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
    const handler = new DetectImportProfileHandler(repo);

    const result = await handler.execute({
      workspaceId: 'ws-1',
      headers: ['date', 'amount'],
    });

    expect(result).toBeDefined();
    if (!result) {
      throw new Error('Expected matching profile');
    }

    expect(result.id).toBe('p-1');
    expect(result.name).toBe('First');
  });
});
