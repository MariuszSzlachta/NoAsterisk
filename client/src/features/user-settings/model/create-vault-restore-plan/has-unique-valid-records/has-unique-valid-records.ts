import { isRecord } from '#shared/lib/is-record';

export const hasUniqueValidRecords = <TRecord extends object>(
  records: ReadonlyArray<object>,
  validator: (value: object) => value is TRecord,
  getKey: (record: TRecord) => string,
): records is ReadonlyArray<TRecord> => {
  const keys = new Set<string>();

  return records.every((record) => {
    if (!isRecord(record) || !validator(record)) {
      return false;
    }

    const key = getKey(record);
    if (key.length === 0 || keys.has(key)) {
      return false;
    }

    keys.add(key);
    return true;
  });
};
