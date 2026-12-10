import { isMatcherType } from '#model/rules/is-matcher-type';
import { MIN_PRIORITY } from '#model/rules/min-priority';

import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonValue } from '#shared/types/json-value';

export const isValidRuleUpdate = (value: JsonValue | undefined): boolean => {
  if (!isJsonObject(value)) {
    return false;
  }

  if (
    value.keyword !== undefined &&
    (typeof value.keyword !== 'string' || value.keyword.trim().length === 0)
  ) {
    return false;
  }

  if (
    value.matcherType !== undefined &&
    (typeof value.matcherType !== 'string' || !isMatcherType(value.matcherType))
  ) {
    return false;
  }

  if (
    value.categoryId !== undefined &&
    (typeof value.categoryId !== 'string' ||
      value.categoryId.trim().length === 0)
  ) {
    return false;
  }

  if (
    value.priority !== undefined &&
    (typeof value.priority !== 'number' ||
      !Number.isFinite(value.priority) ||
      value.priority < MIN_PRIORITY)
  ) {
    return false;
  }

  return true;
};
