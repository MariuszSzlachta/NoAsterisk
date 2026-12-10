import { normalizeHeaderKeyword } from '#features/csv-import/model/parsing/data-boundary-detector/helpers/normalize-header-keyword';
import { normalizedHeaderKeywords } from '#features/csv-import/model/parsing/data-boundary-detector/normalized-header-keywords';

export const countHeaderKeywordMatches = (value: string): number => {
  const normalizedValue = normalizeHeaderKeyword(value);
  return normalizedHeaderKeywords.filter((keyword) =>
    normalizedValue.includes(keyword),
  ).length;
};
