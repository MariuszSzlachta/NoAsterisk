import type { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';

export const formatRange = (
  range: DateRange | undefined,
): string | undefined => {
  const dateFormat = 'd MMM yyyy';
  if (!range?.from) {
    return undefined;
  }

  const fromStr = format(range.from, dateFormat, { locale: pl });
  if (!range.to) {
    return fromStr;
  }

  const toStr = format(range.to, dateFormat, { locale: pl });
  return `${fromStr} – ${toStr}`;
};
