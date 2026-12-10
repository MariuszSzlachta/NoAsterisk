import { HEADER_KEYWORDS } from '#features/csv-import/model/parsing/data-boundary-detector/constants/header-keywords';
import { normalizeHeaderKeyword } from '#features/csv-import/model/parsing/data-boundary-detector/helpers/normalize-header-keyword';

export const normalizedHeaderKeywords: ReadonlyArray<string> =
  HEADER_KEYWORDS.map(normalizeHeaderKeyword);
