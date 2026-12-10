import type {
  LegacySource,
  ValidatedLegacySource,
} from '#shared/adapters/persistence/migrations/legacy-types';
import { readLegacyStorageItem } from '#shared/adapters/persistence/migrations/read-legacy-storage-item';
import { isJsonObject } from '#shared/lib/is-json-object';
import { isRecord } from '#shared/lib/is-record';
import { parseJsonValue } from '#shared/lib/parse-json-value';
import type { JsonObject, JsonValue } from '#shared/types/json-value';

export const readLegacySource = <TRecord extends object>(
  source: LegacySource<TRecord>,
): ValidatedLegacySource<TRecord> | 'absent' | 'invalid' => {
  const storageRead = readLegacyStorageItem(source.key);
  if (storageRead.status === 'unavailable') {
    return 'invalid';
  }

  const raw = storageRead.value;
  if (raw === null) {
    return 'absent';
  }

  const parsed = parseJsonValue(raw);
  if (!isJsonObject(parsed) || !isRecord(parsed.state)) {
    return 'invalid';
  }

  const rawRecords = parsed.state[source.stateField];
  const isValidRecord = (record: JsonValue): record is JsonObject & TRecord =>
    isJsonObject(record) && source.validator(record);
  if (!Array.isArray(rawRecords) || !rawRecords.every(isValidRecord)) {
    return 'invalid';
  }

  return { source, records: rawRecords };
};
