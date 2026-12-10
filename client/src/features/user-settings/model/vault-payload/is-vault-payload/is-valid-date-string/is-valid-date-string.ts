export const isValidDateString = (value: string): boolean =>
  value.length > 0 && Number.isFinite(Date.parse(value));
