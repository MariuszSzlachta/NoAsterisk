import { COMBINING_MARK_PATTERN } from '#features/csv-import/model/parsing/strategies/resolve-strategy/combining-mark-pattern';
import { MONETARY_HEADER_PATTERN } from '#features/csv-import/model/parsing/strategies/resolve-strategy/monetary-header-pattern';

export const hasMonetaryTail = (headers: readonly string[]): boolean => {
  const tail = headers.at(-1) ?? '';
  const normalized = tail
    .normalize('NFKD')
    .replace(COMBINING_MARK_PATTERN, '')
    .toLowerCase();
  return MONETARY_HEADER_PATTERN.test(normalized);
};
