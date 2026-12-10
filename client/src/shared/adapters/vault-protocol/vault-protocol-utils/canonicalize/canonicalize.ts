import { z } from 'zod';

import { stringifyJsonObject } from '#shared/adapters/vault-protocol/stringify-json-object';
import { sortedValue } from '#shared/adapters/vault-protocol/vault-protocol-utils/sorted-value';

export const canonicalize = (value: object): string => {
  const serialized = stringifyJsonObject(value);
  if (serialized === undefined) {
    throw new Error('Value cannot be represented as JSON');
  }

  const parsed = z.json().parse(JSON.parse(serialized));
  const canonical = JSON.stringify(sortedValue(parsed));
  return canonical;
};
