export const isNonNegativeInteger = (value: number): boolean =>
  Number.isInteger(value) && value >= 0;
