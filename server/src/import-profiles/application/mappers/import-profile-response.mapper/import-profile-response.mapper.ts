import { ImportProfile } from '@import-profiles/domain/import-profile.entity';
import { ImportProfileResponseDto } from '@import-profiles/application/dto/import-profile-response.dto';
import { STRATEGY_TO_DTO } from '@import-profiles/application/mappers/strategy.mapper/to-dto';

export class ImportProfileResponseMapper {
  static toDto(entity: ImportProfile): ImportProfileResponseDto {
    return {
      id: entity.id,
      workspaceId: entity.workspaceId,
      name: entity.name,
      columnMappings: entity.columnMappings.map((m) => ({
        sourceColumn: m.sourceColumn,
        targetField: m.targetField,
        isRequired: m.isRequired,
      })),
      parserConfig: {
        delimiter: entity.parserConfig.delimiter,
        hasHeader: entity.parserConfig.hasHeader,
        dateFormat: entity.parserConfig.dateFormat,
        encoding: entity.parserConfig.encoding,
      },
      anonymizationConfig: {
        fieldsToAnonymize: [...entity.anonymizationConfig.fieldsToAnonymize],
        strategy: STRATEGY_TO_DTO[entity.anonymizationConfig.strategy],
      },
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
    };
  }
}
