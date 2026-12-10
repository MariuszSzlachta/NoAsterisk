import { UNICODE_LETTER_CLASS } from '#features/csv-import/model/parsing/date-parser/formats/all-formats/constants/unicode-letter-class';

export const MONTH_NAME_PATTERNS = {
  dayMonthAbbreviationYear: new RegExp(
    `^(\\d{2})-(${UNICODE_LETTER_CLASS}{3,12})-(\\d{4})$`,
  ),
  dayMonthYear: new RegExp(
    `^(\\d{1,2})\\s+(${UNICODE_LETTER_CLASS}{3,12})\\s+(\\d{4})$`,
  ),
};
