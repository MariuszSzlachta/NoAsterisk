export const omitProperty = <
  TRecord extends object,
  TKey extends keyof TRecord,
>(
  record: TRecord,
  key: TKey,
): Omit<TRecord, TKey> => {
  const copy = { ...record };
  Reflect.deleteProperty(copy, key);
  return copy;
};
