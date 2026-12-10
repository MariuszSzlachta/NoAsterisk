import { isJsonObject } from '@shared/application/is-json-object';
import type { JsonValue } from '@shared/types/json-value';

export const getOldEnrollmentDeviceId = (
  proof: JsonValue | undefined,
): string | undefined => {
  if (!isJsonObject(proof) || typeof proof.oldDeviceId !== 'string') {
    return undefined;
  }

  return proof.oldDeviceId;
};
