import { NON_BREAKING_SPACE_PATTERN } from '#features/csv-import/model/parsing/shared/text-normalizers/normalize-nbsp-pattern';

export const normalizeNbsp = (text: string): string =>
  text.replace(NON_BREAKING_SPACE_PATTERN, ' ');
