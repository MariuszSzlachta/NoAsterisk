import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';

export const buildColumnMapping = (
  overrides?: Partial<{
    readonly sourceColumn: string;
    readonly targetField: string;
    readonly isRequired: boolean;
  }>,
): ColumnMapping =>
  new ColumnMapping(
    overrides?.sourceColumn ?? 'Date',
    overrides?.targetField ?? 'date',
    overrides?.isRequired ?? true,
  );
