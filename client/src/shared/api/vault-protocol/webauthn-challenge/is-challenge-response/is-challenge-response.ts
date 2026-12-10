import type { ChallengeResponse } from '#shared/api/vault-protocol/webauthn-challenge/types';
import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonObject, JsonValue } from '#shared/types/json-value';

export const isChallengeResponse = (
  value: JsonValue | undefined,
): value is JsonObject & ChallengeResponse =>
  isJsonObject(value) &&
  'challenge' in value &&
  typeof value.challenge === 'string' &&
  'expiresAt' in value &&
  typeof value.expiresAt === 'string' &&
  'type' in value &&
  value.type === 'authentication' &&
  'userVerification' in value &&
  value.userVerification === 'required';
