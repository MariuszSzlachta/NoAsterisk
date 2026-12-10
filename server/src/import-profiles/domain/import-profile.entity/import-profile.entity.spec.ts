import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';
import { DomainError } from '@budget/domain';
import { buildColumnMapping } from '@import-profiles/domain/test-support/build-column-mapping';
import { buildParserConfig } from '@import-profiles/domain/test-support/build-parser-config';
import { buildAnonymizationConfig } from '@import-profiles/domain/test-support/build-anonymization-config';
import { buildCreateProps } from '@import-profiles/domain/test-support/build-import-profile-create-props';
describe('ImportProfile', () => {
  describe('create', () => {
    it('creates profile with generated id and timestamps', () => {
      const profile = ImportProfile.create(buildCreateProps());

      expect(profile.id).toBeDefined();
      expect(profile.workspaceId).toBe('ws-1');
      expect(profile.name).toBe('My Bank Profile');
      expect(profile.columnMappings).toHaveLength(1);
      expect(profile.createdAt).toBeInstanceOf(Date);
      expect(profile.updatedAt).toBeInstanceOf(Date);
    });

    it('throws when workspaceId is empty', () => {
      expect(() =>
        ImportProfile.create({ ...buildCreateProps(), workspaceId: '' }),
      ).toThrow(DomainError);
    });

    it('throws when name is empty', () => {
      expect(() =>
        ImportProfile.create({ ...buildCreateProps(), name: '  ' }),
      ).toThrow(DomainError);
    });

    it('throws when columnMappings is empty', () => {
      expect(() =>
        ImportProfile.create({ ...buildCreateProps(), columnMappings: [] }),
      ).toThrow(DomainError);
    });
  });

  describe('constructor invariants', () => {
    it('throws when id is empty', () => {
      expect(
        () =>
          new ImportProfile(
            '',
            'ws-1',
            'name',
            [buildColumnMapping()],
            buildParserConfig(),
            buildAnonymizationConfig(),
            new Date(),
            new Date(),
          ),
      ).toThrow(DomainError);
    });

    it('throws when workspaceId is empty', () => {
      expect(
        () =>
          new ImportProfile(
            'id-1',
            '',
            'name',
            [buildColumnMapping()],
            buildParserConfig(),
            buildAnonymizationConfig(),
            new Date(),
            new Date(),
          ),
      ).toThrow(DomainError);
    });

    it('throws when name is empty', () => {
      expect(
        () =>
          new ImportProfile(
            'id-1',
            'ws-1',
            '  ',
            [buildColumnMapping()],
            buildParserConfig(),
            buildAnonymizationConfig(),
            new Date(),
            new Date(),
          ),
      ).toThrow(DomainError);
    });

    it('throws when columnMappings is empty array', () => {
      expect(
        () =>
          new ImportProfile(
            'id-1',
            'ws-1',
            'name',
            [],
            buildParserConfig(),
            buildAnonymizationConfig(),
            new Date(),
            new Date(),
          ),
      ).toThrow(DomainError);
    });

    it('throws when columnMappings has duplicate sourceColumn', () => {
      expect(
        () =>
          new ImportProfile(
            'id-1',
            'ws-1',
            'name',
            [
              new ColumnMapping('Date', 'date', true),
              new ColumnMapping('Date', 'startDate', false),
            ],
            buildParserConfig(),
            buildAnonymizationConfig(),
            new Date(),
            new Date(),
          ),
      ).toThrow(DomainError);
    });

    it('throws when name exceeds 255 characters', () => {
      expect(
        () =>
          new ImportProfile(
            'id-1',
            'ws-1',
            'a'.repeat(256),
            [buildColumnMapping()],
            buildParserConfig(),
            buildAnonymizationConfig(),
            new Date(),
            new Date(),
          ),
      ).toThrow(DomainError);
    });
  });

  describe('update', () => {
    it('returns new instance with updated name and new updatedAt', () => {
      const original = ImportProfile.create(buildCreateProps());
      const updated = original.update({ name: 'New Name' });

      expect(updated.id).toBe(original.id);
      expect(updated.workspaceId).toBe(original.workspaceId);
      expect(updated.name).toBe('New Name');
      expect(updated.columnMappings).toBe(original.columnMappings);
      expect(updated.parserConfig).toBe(original.parserConfig);
      expect(updated.anonymizationConfig).toBe(original.anonymizationConfig);
      expect(updated.createdAt).toBe(original.createdAt);
    });

    it('throws when updating name to whitespace', () => {
      const profile = ImportProfile.create(buildCreateProps());
      expect(() => profile.update({ name: '  ' })).toThrow(DomainError);
    });

    it('propagates all fields when updating only parserConfig', () => {
      const original = ImportProfile.create(buildCreateProps());
      const newParser = new ParserConfig(';', false, 'DD/MM/YYYY', 'utf-8');
      const updated = original.update({ parserConfig: newParser });

      expect(updated.name).toBe(original.name);
      expect(updated.columnMappings).toBe(original.columnMappings);
      expect(updated.anonymizationConfig).toBe(original.anonymizationConfig);
      expect(updated.parserConfig).toBe(newParser);
    });
  });

  describe('matchesHeaders', () => {
    it('returns true when all required mappings have matching headers', () => {
      const profile = ImportProfile.create({
        ...buildCreateProps(),
        columnMappings: [
          new ColumnMapping('Date', 'date', true),
          new ColumnMapping('Amount', 'amount', true),
          new ColumnMapping('Note', 'note', false),
        ],
      });

      expect(profile.matchesHeaders(['Date', 'Amount', 'Extra'])).toBe(true);
    });

    it('returns false when a required mapping is missing from headers', () => {
      const profile = ImportProfile.create({
        ...buildCreateProps(),
        columnMappings: [
          new ColumnMapping('Date', 'date', true),
          new ColumnMapping('Amount', 'amount', true),
        ],
      });

      expect(profile.matchesHeaders(['Date', 'Other'])).toBe(false);
    });

    it('ignores optional mappings not present in headers', () => {
      const profile = ImportProfile.create({
        ...buildCreateProps(),
        columnMappings: [
          new ColumnMapping('Date', 'date', true),
          new ColumnMapping('Optional', 'opt', false),
        ],
      });

      expect(profile.matchesHeaders(['Date'])).toBe(true);
    });
  });
});
