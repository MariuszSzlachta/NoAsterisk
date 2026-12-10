import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';

export const buildProfile = (
  overrides?: Partial<{
    readonly id: string;
    readonly workspaceId: string;
    readonly name: string;
  }>,
): ImportProfile =>
  new ImportProfile(
    overrides?.id ?? 'profile-1',
    overrides?.workspaceId ?? 'ws-1',
    overrides?.name ?? 'My Bank',
    [
      new ColumnMapping('date', 'date', true),
      new ColumnMapping('amount', 'amount', true),
    ],
    new ParserConfig(',', true, 'YYYY-MM-DD', 'UTF-8'),
    new AnonymizationConfig(['title'], AnonymizationStrategy.Hash),
    new Date('2026-06-01'),
    new Date('2026-06-01'),
  );
