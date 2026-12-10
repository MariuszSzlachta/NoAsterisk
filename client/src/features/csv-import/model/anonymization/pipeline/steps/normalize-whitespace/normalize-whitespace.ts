import { MULTI_SPACE_PATTERN } from '#features/csv-import/model/anonymization/pipeline/steps/normalize-whitespace/constants/multi-space-pattern';
import { TAB_PATTERN } from '#features/csv-import/model/anonymization/pipeline/steps/normalize-whitespace/constants/tab-pattern';

export const normalizeWhitespace = (text: string): string =>
  text.replace(TAB_PATTERN, ' ').replace(MULTI_SPACE_PATTERN, ' ').trim();
