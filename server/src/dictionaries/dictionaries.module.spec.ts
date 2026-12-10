import { MODULE_METADATA } from '@nestjs/common/constants';
import { DICTIONARY_REPOSITORY } from '@dictionaries/domain/ports/dictionary.repository';
import { DictionariesModule } from '@dictionaries/dictionaries.module';

describe('DictionariesModule', () => {
  it('exports the dictionary repository token', () => {
    expect(
      Reflect.getMetadata(MODULE_METADATA.EXPORTS, DictionariesModule),
    ).toContain(DICTIONARY_REPOSITORY);
  });
});
