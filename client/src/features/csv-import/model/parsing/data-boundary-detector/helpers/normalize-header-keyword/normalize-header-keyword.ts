import { COMBINING_MARK_PATTERN } from '#features/csv-import/model/parsing/data-boundary-detector/constants/combining-mark.pattern';

export const normalizeHeaderKeyword = (value: string): string =>
  value.normalize('NFKD').replace(COMBINING_MARK_PATTERN, '').toLowerCase();
