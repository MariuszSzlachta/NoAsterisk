export const hasOnlyKeys = (
  value: object,
  keys: ReadonlyArray<string>,
): boolean =>
  Object.keys(value).every((key) => keys.includes(key)) &&
  keys.every((key) => key in value);
