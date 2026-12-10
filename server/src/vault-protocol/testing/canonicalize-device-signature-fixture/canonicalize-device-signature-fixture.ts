import { canonicalizeJsonValue } from '@shared/infrastructure/canonicalize-json-value';
import type { JsonValue } from '@shared/types/json-value';

export const canonicalizeDeviceSignatureFixture = (value: JsonValue): string =>
  JSON.stringify(canonicalizeJsonValue(value));
