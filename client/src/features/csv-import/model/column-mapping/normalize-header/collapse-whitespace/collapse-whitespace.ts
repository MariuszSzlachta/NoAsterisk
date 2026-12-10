import { COLLAPSE_WHITESPACE_PATTERN } from '#features/csv-import/model/column-mapping/normalize-header/patterns/collapse-whitespace';
import type { NormalizeStep } from '#features/csv-import/model/column-mapping/normalize-step';

export const collapseWhitespace: NormalizeStep = (s) =>
  s.replace(COLLAPSE_WHITESPACE_PATTERN, ' ').trim();
