import { STRIP_LEADING_HASH_PATTERN } from '#features/csv-import/model/column-mapping/normalize-header/patterns/strip-leading-hash';
import type { NormalizeStep } from '#features/csv-import/model/column-mapping/normalize-step';

export const stripLeadingHash: NormalizeStep = (s) =>
  s.replace(STRIP_LEADING_HASH_PATTERN, '');
