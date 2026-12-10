import { STRIP_SURROUNDING_QUOTES_PATTERN } from '#features/csv-import/model/column-mapping/normalize-header/patterns/strip-surrounding-quotes';
import type { NormalizeStep } from '#features/csv-import/model/column-mapping/normalize-step';

export const stripSurroundingQuotes: NormalizeStep = (s) =>
  s.replace(STRIP_SURROUNDING_QUOTES_PATTERN, '');
