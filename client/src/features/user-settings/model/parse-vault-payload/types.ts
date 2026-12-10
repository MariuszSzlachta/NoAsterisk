import type { JsonObject } from '#shared/types/json-value';

export interface LegacyCollectionRecords {
  readonly records: ReadonlyArray<JsonObject>;
  readonly hasInvalidRecords: boolean;
}
