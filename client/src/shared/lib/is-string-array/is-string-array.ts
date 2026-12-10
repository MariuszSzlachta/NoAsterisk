export const isStringArray = <TValue>(
  value: TValue,
): value is TValue & ReadonlyArray<string> =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');
