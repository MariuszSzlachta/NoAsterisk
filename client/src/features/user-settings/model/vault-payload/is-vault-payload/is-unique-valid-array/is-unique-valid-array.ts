export const isUniqueValidArray = <TRecord extends object>(
  value: ReadonlyArray<object>,
  validator: (item: object) => item is TRecord,
  getKey: (item: TRecord) => string,
): value is ReadonlyArray<TRecord> => {
  const keys = new Set<string>();
  return value.every((item) => {
    if (!validator(item)) {
      return false;
    }

    const key = getKey(item);
    if (key.length === 0 || keys.has(key)) {
      return false;
    }

    keys.add(key);
    return true;
  });
};
