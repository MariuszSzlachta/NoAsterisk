export const DATE_FORMAT_TEST_PATTERNS: {
  readonly dayMonthFourDigit: RegExp;
  readonly dayMonthTwoDigit: RegExp;
  readonly anyTwoCharacterGroups: RegExp;
  readonly optionalFourDigitYear: RegExp;
} = {
  dayMonthFourDigit: /^(\d{2})\.(\d{2})\.(\d{4})$/,
  dayMonthTwoDigit: /^(\d{2})\.(\d{2})\.(\d{2})$/,
  anyTwoCharacterGroups: /^(..)\.(..)\.(..)$/,
  optionalFourDigitYear: /^(\d{2})\.(\d{2})\.(\d{4})?$/,
};
