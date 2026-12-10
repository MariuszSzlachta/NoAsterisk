import { canonicalizeJsonValue } from '@shared/infrastructure/canonicalize-json-value';
import type { JsonValue } from '@shared/types/json-value';

// Test fixtures are canonicalized as JSON before signing.
export const canonicalFixtureJson = (value: JsonValue): JsonValue =>
  canonicalizeJsonValue(value, (left, right) => left.localeCompare(right));
