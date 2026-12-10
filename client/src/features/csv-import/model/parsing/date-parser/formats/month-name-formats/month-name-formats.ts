import { MONTH_NAME_PATTERNS } from '#features/csv-import/model/parsing/date-parser/formats/month-name-patterns';
import { parseMonthName } from '#features/csv-import/model/parsing/date-parser/locales/parse-month-name';
import type { MonthNameFormatDef } from '#features/csv-import/model/parsing/types/month-name-format-def';

export const MONTH_NAME_FORMATS: readonly MonthNameFormatDef[] = [
  {
    format: 'DD-MMM-YYYY',
    regex: MONTH_NAME_PATTERNS.dayMonthAbbreviationYear,
    parse: parseMonthName,
  },
  {
    format: 'DD Mon YYYY',
    regex: MONTH_NAME_PATTERNS.dayMonthYear,
    parse: parseMonthName,
  },
];
