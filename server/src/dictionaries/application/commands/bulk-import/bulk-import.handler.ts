import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import {
  DICTIONARY_REPOSITORY,
  DictionaryRepository,
} from '@dictionaries/domain/ports/dictionary.repository';
import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import { isDictionaryType } from '@dictionaries/domain/dictionary-type.guard';
import { BulkImportResultDto } from '@dictionaries/application/dto/bulk-import-result';
import type { BulkImportCommand } from '@dictionaries/application/commands/bulk-import/types';

@Injectable()
export class BulkImportHandler {
  constructor(
    @Inject(DICTIONARY_REPOSITORY)
    private readonly repo: DictionaryRepository,
  ) {}

  async execute(command: BulkImportCommand): Promise<BulkImportResultDto> {
    if (!isDictionaryType(command.type)) {
      throw new BadRequestException('Invalid dictionary type');
    }

    const type: DictionaryType = command.type;

    const existingEntries = await this.repo.findByType(type);
    const existingValues = new Set(existingEntries.map((e) => e.value));

    const seenValues = new Set<string>();
    const entries = command.values.flatMap((rawValue) => {
      const entry = DictionaryEntry.create({ type, value: rawValue });
      if (seenValues.has(entry.value) || existingValues.has(entry.value)) {
        return [];
      }

      seenValues.add(entry.value);
      return [entry];
    });
    const skipped = command.values.length - entries.length;

    const imported =
      entries.length > 0 ? await this.repo.saveBatch(entries) : 0;

    return { imported, skipped };
  }
}
