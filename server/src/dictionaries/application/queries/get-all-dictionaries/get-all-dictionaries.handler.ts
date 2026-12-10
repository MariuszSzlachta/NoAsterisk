import { Inject, Injectable } from '@nestjs/common';

import {
  DICTIONARY_REPOSITORY,
  DictionaryRepository,
} from '@dictionaries/domain/ports/dictionary.repository';
import type { DictionaryResponseDto } from '@dictionaries/application/dto/dictionary-response';
import { DictionaryResponseMapper } from '@dictionaries/application/mappers/dictionary-response.mapper';

@Injectable()
export class GetAllDictionariesHandler {
  constructor(
    @Inject(DICTIONARY_REPOSITORY)
    private readonly repo: DictionaryRepository,
  ) {}

  async execute(): Promise<DictionaryResponseDto> {
    const entries = await this.repo.findAll();
    return DictionaryResponseMapper.toGroupedDto(entries);
  }
}
