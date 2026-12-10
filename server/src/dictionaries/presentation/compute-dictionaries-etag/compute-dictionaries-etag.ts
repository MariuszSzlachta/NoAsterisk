import { createHash } from 'node:crypto';

import type { DictionaryResponseDto } from '@dictionaries/application/dto/dictionary-response';

export const computeDictionariesEtag = (
  data: DictionaryResponseDto | readonly string[],
): string => {
  const hash = createHash('md5').update(JSON.stringify(data)).digest('hex');
  return `"${hash}"`;
};
