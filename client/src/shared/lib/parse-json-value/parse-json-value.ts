import { z } from 'zod';

import type { JsonValue } from '#shared/types/json-value';

export const parseJsonValue = (serialized: string): JsonValue | undefined => {
  try {
    return z.json().parse(JSON.parse(serialized));
  } catch {
    return undefined;
  }
};
