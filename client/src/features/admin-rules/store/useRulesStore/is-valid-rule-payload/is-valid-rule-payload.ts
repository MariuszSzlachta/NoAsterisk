import { isMatcherType } from '#model/rules/is-matcher-type';
import { MIN_PRIORITY } from '#model/rules/min-priority';

import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonValue } from '#shared/types/json-value';

export const isValidRulePayload = (value: JsonValue | undefined): boolean => {
  if (
    !isJsonObject(value) ||
    typeof value.keyword !== 'string' ||
    typeof value.categoryId !== 'string' ||
    typeof value.priority !== 'number' ||
    typeof value.matcherType !== 'string' ||
    !isMatcherType(value.matcherType)
  ) {
    return false;
  }

  return (
    value.keyword.trim().length > 0 &&
    value.categoryId.trim().length > 0 &&
    Number.isFinite(value.priority) &&
    value.priority >= MIN_PRIORITY
  );
};
