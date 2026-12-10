import { parseJsonValue } from '#shared/lib/parse-json-value';
import { sortJsonValue } from '#shared/lib/sort-json-value';
import { stringifyJsonValue } from '#shared/lib/stringify-json-value';

export const canonicalizeJsonValue = (value: object): string => {
  const serialized = stringifyJsonValue(value);
  if (serialized === undefined) {
    throw new Error('Vault data cannot be represented as JSON');
  }

  const parsed = parseJsonValue(serialized);
  if (parsed === undefined) {
    throw new Error('Vault data cannot be represented as JSON');
  }

  const canonical = stringifyJsonValue(sortJsonValue(parsed));
  if (canonical === undefined) {
    throw new Error('Vault data cannot be represented as JSON');
  }

  return canonical;
};
