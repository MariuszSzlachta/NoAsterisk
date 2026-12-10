import { NUMERIC_DATE_PATTERNS } from '#features/csv-import/model/parsing/date-parser/formats/numeric-date-patterns';
import { resolveYear } from '#features/csv-import/model/parsing/date-parser/formats/resolve-year';
import type { NumericFormatDef } from '#features/csv-import/model/parsing/types/numeric-format-def';

export const NUMERIC_FORMATS: readonly NumericFormatDef[] = [
  {
    format: 'YYYY-MM-DD',
    regex: NUMERIC_DATE_PATTERNS.yearMonthDayDash,
    groups: { year: 1, month: 2, day: 3 },
  },
  {
    format: 'DD.MM.YYYY',
    regex: NUMERIC_DATE_PATTERNS.dayMonthYearDot,
    groups: { year: 3, month: 2, day: 1 },
  },
  {
    format: 'DD/MM/YYYY',
    regex: NUMERIC_DATE_PATTERNS.dayMonthYearSlash,
    groups: { year: 3, month: 2, day: 1 },
  },
  {
    format: 'DD-MM-YYYY',
    regex: NUMERIC_DATE_PATTERNS.dayMonthYearDash,
    groups: { year: 3, month: 2, day: 1 },
  },
  {
    format: 'YYYY/MM/DD',
    regex: NUMERIC_DATE_PATTERNS.yearMonthDaySlash,
    groups: { year: 1, month: 2, day: 3 },
  },
  {
    format: 'YYYY.MM.DD',
    regex: NUMERIC_DATE_PATTERNS.yearMonthDayDot,
    groups: { year: 1, month: 2, day: 3 },
  },
  {
    format: 'DD.MM.YY',
    regex: NUMERIC_DATE_PATTERNS.dayMonthShortYearDot,
    groups: { year: 3, month: 2, day: 1 },
    yearResolver: resolveYear,
  },
  {
    format: 'DD/MM/YY',
    regex: NUMERIC_DATE_PATTERNS.dayMonthShortYearSlash,
    groups: { year: 3, month: 2, day: 1 },
    yearResolver: resolveYear,
  },
  {
    format: 'DD-MM-YY',
    regex: NUMERIC_DATE_PATTERNS.dayMonthShortYearDash,
    groups: { year: 3, month: 2, day: 1 },
    yearResolver: resolveYear,
  },
];
