import { DeleteImportProfileHandler } from '@import-profiles/application/commands/delete-import-profile.handler';
import { ImportProfileRepository } from '@import-profiles/application/ports/import-profile.repository';
import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';

describe('DeleteImportProfileHandler', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns true when profile exists and is deleted', async () => {
    const profile = new ImportProfile(
      'profile-1',
      'ws-1',
      'My Bank',
      [
        new ColumnMapping('date', 'date', true),
        new ColumnMapping('amount', 'amount', true),
      ],
      new ParserConfig(',', true, 'YYYY-MM-DD', 'UTF-8'),
      new AnonymizationConfig(['title'], AnonymizationStrategy.Hash),
      new Date('2026-06-01'),
      new Date('2026-06-01'),
    );
    const repo: jest.Mocked<ImportProfileRepository> = {
      save: jest.fn().mockImplementation((saved) => Promise.resolve(saved)),
      findById: jest.fn().mockResolvedValue(profile),
      findByWorkspaceId: jest.fn(),
      findByName: jest.fn(),
      delete: jest.fn().mockResolvedValue(undefined),
    };
    const handler = new DeleteImportProfileHandler(repo);

    const result = await handler.execute({
      workspaceId: 'ws-1',
      id: 'profile-1',
    });

    expect(result).toBe(true);
    expect(repo.delete).toHaveBeenCalledWith('ws-1', 'profile-1');
  });

  it('returns false when profile not found', async () => {
    const repo: jest.Mocked<ImportProfileRepository> = {
      save: jest.fn().mockImplementation((saved) => Promise.resolve(saved)),
      findById: jest.fn().mockResolvedValue(undefined),
      findByWorkspaceId: jest.fn(),
      findByName: jest.fn(),
      delete: jest.fn(),
    };
    const handler = new DeleteImportProfileHandler(repo);

    const result = await handler.execute({
      workspaceId: 'ws-1',
      id: 'nonexistent',
    });

    expect(result).toBe(false);
    expect(repo.delete).not.toHaveBeenCalled();
  });

  it('returns false when workspaceId does not match', async () => {
    const repo: jest.Mocked<ImportProfileRepository> = {
      save: jest.fn().mockImplementation((saved) => Promise.resolve(saved)),
      findById: jest.fn().mockResolvedValue(undefined),
      findByWorkspaceId: jest.fn(),
      findByName: jest.fn(),
      delete: jest.fn(),
    };
    const handler = new DeleteImportProfileHandler(repo);

    const result = await handler.execute({
      workspaceId: 'wrong-ws',
      id: 'profile-1',
    });

    expect(result).toBe(false);
    expect(repo.delete).not.toHaveBeenCalled();
  });
});
