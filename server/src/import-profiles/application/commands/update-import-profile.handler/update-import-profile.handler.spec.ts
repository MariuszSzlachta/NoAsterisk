import { buildRepo } from '@import-profiles/application/commands/test-fixtures/build-repo';
import { buildProfile } from '@import-profiles/application/commands/test-fixtures/build-profile';
import { DomainError } from '@budget/domain';
import { UpdateImportProfileHandler } from '@import-profiles/application/commands/update-import-profile.handler';
import { ImportProfileRepository } from '@import-profiles/application/ports/import-profile.repository';
import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';

describe('UpdateImportProfileHandler', () => {
  afterEach(() => jest.clearAllMocks());

  it('updates and returns DTO', async () => {
    const existing = new ImportProfile(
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
      save: jest.fn().mockImplementation((profile) => Promise.resolve(profile)),
      findById: jest.fn().mockResolvedValue(existing),
      findByWorkspaceId: jest.fn(),
      findByName: jest.fn().mockResolvedValue(undefined),
      delete: jest.fn(),
    };
    const handler = new UpdateImportProfileHandler(repo);

    const result = await handler.execute({
      workspaceId: 'ws-1',
      id: 'profile-1',
      name: 'New Name',
    });

    expect(result?.name).toBe('New Name');
    expect(repo.save).toHaveBeenCalled();
  });

  it('returns undefined when not found', async () => {
    const repo: jest.Mocked<ImportProfileRepository> = {
      save: jest.fn().mockImplementation((profile) => Promise.resolve(profile)),
      findById: jest.fn().mockResolvedValue(undefined),
      findByWorkspaceId: jest.fn(),
      findByName: jest.fn(),
      delete: jest.fn(),
    };
    const handler = new UpdateImportProfileHandler(repo);

    const result = await handler.execute({
      workspaceId: 'ws-1',
      id: 'nonexistent',
    });

    expect(result).toBeUndefined();
  });

  it('throws DomainError when new name already taken', async () => {
    const repo = buildRepo();
    repo.findById.mockResolvedValue(buildProfile());
    repo.findByName.mockResolvedValue(buildProfile({ id: 'other-profile' }));
    const handler = new UpdateImportProfileHandler(repo);

    await expect(
      handler.execute({
        workspaceId: 'ws-1',
        id: 'profile-1',
        name: 'Taken Name',
      }),
    ).rejects.toThrow(DomainError);
  });
});
