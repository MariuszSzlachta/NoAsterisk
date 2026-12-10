export interface ColumnMappingDto {
  readonly sourceColumn: string;
  readonly targetField: string;
  readonly isRequired: boolean;
}

export interface ParserConfigDto {
  readonly delimiter: string;
  readonly hasHeader: boolean;
  readonly dateFormat: string;
  readonly encoding: string;
}

export interface AnonymizationConfigDto {
  readonly fieldsToAnonymize: readonly string[];
  readonly strategy: 'Hash' | 'Mask' | 'Remove';
}

export interface ImportProfileResponseDto {
  readonly id: string;
  readonly workspaceId: string;
  readonly name: string;
  readonly columnMappings: readonly ColumnMappingDto[];
  readonly parserConfig: ParserConfigDto;
  readonly anonymizationConfig: AnonymizationConfigDto;
  readonly createdAt: string;
  readonly updatedAt: string;
}
