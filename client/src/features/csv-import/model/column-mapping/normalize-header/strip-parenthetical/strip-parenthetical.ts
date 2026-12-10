import { STRIP_TRAILING_PARENTHETICAL_PATTERN } from '#features/csv-import/model/column-mapping/normalize-header/patterns/strip-trailing-parenthetical';
import type { NormalizeStep } from '#features/csv-import/model/column-mapping/normalize-step';

export const stripParenthetical: NormalizeStep = (s) =>
  s.replace(STRIP_TRAILING_PARENTHETICAL_PATTERN, '');
