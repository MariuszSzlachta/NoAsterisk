export const CSV_PARSER_E2E_PATTERNS: {
  readonly isoDate: RegExp;
  readonly signedNumber: RegExp;
  readonly typeCode: RegExp;
  readonly numericBalance: RegExp;
  readonly containsDigit: RegExp;
  readonly year: RegExp;
  readonly dayMonthDate: RegExp;
  readonly dayMonthPrefix: RegExp;
  readonly indianBalance: RegExp;
  readonly digits: RegExp;
  readonly decimalNumber: RegExp;
} = {
  isoDate: /\d{4}-\d{2}-\d{2}/,
  signedNumber: /[+-]?\d/,
  typeCode: /^[A-Z0-9]+$/,
  numericBalance: /[\d.,() ]+/,
  containsDigit: /\d/,
  year: /\d{4}/,
  dayMonthDate: /\d{2}\.\d{2}\.\d{4}/,
  dayMonthPrefix: /\d{2}[.-]/,
  indianBalance: /[\d,]+\.\d{2}/,
  digits: /\d+/,
  decimalNumber: /[\d.,]+/,
};
