import type { AnonymizationStrategyDto } from '@import-profiles/application/mappers/strategy.mapper';

export interface CreateImportProfileCommand {
  readonly workspaceId: string;
  readonly name: string;
  readonly columnMappings: readonly {
    readonly sourceColumn: string;
    readonly targetField: string;
    readonly isRequired: boolean;
  }[];
  readonly parserConfig: {
    readonly delimiter: string;
    readonly hasHeader: boolean;
    readonly dateFormat: string;
    readonly encoding: string;
  };
  readonly anonymizationConfig: {
    readonly fieldsToAnonymize: readonly string[];
    readonly strategy: AnonymizationStrategyDto;
  };
}
