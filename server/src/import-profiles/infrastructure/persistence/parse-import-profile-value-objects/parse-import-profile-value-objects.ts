import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';
import type { JsonValue } from '@shared/types/json-value';
import { columnMappingsSchema } from '@import-profiles/infrastructure/persistence/column-mappings-schema';
import { parserConfigSchema } from '@import-profiles/infrastructure/persistence/parser-config-schema';
import { anonymizationConfigSchema } from '@import-profiles/infrastructure/persistence/anonymization-config-schema';
import { resolveAnonymizationStrategy } from '@import-profiles/infrastructure/persistence/resolve-anonymization-strategy';

/**
 * PostgreSQL JSONB values are untrusted persisted data; each schema below
 * narrows its independent configuration before domain value objects are built.
 */
export const parseImportProfileValueObjects = (
  columnMappingsValue: JsonValue,
  parserConfigValue: JsonValue,
  anonymizationConfigValue: JsonValue,
): {
  readonly columnMappings: readonly ColumnMapping[];
  readonly parserConfig: ParserConfig;
  readonly anonymizationConfig: AnonymizationConfig;
} => {
  const columnMappings = columnMappingsSchema.safeParse(columnMappingsValue);
  const parserConfig = parserConfigSchema.safeParse(parserConfigValue);
  const anonymizationConfig = anonymizationConfigSchema.safeParse(
    anonymizationConfigValue,
  );
  if (
    !columnMappings.success ||
    !parserConfig.success ||
    !anonymizationConfig.success
  ) {
    throw new Error('Corrupted DB data: invalid import profile configuration');
  }

  const strategy = resolveAnonymizationStrategy(
    anonymizationConfig.data.strategy,
  );

  return {
    columnMappings: columnMappings.data.map(
      (mapping) =>
        new ColumnMapping(
          mapping.sourceColumn,
          mapping.targetField,
          mapping.isRequired,
        ),
    ),
    parserConfig: new ParserConfig(
      parserConfig.data.delimiter,
      parserConfig.data.hasHeader,
      parserConfig.data.dateFormat,
      parserConfig.data.encoding,
    ),
    anonymizationConfig: new AnonymizationConfig(
      anonymizationConfig.data.fieldsToAnonymize,
      strategy,
    ),
  };
};
