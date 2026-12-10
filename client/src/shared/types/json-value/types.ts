export type JsonValue =
  | string
  | number
  | boolean
  | null
  | ReadonlyArray<JsonValue>
  | JsonObject;

export interface JsonObject {
  readonly [key: string]: JsonValue;
}
