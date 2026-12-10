import { parseAuthUser } from '#features/auth/model/parse-auth-response/parse-auth-user';
import type { AuthResponse } from '#features/auth/model/types/auth-response';
import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonValue } from '#shared/types/json-value';

export const parseAuthResponse = (
  data: JsonValue | undefined,
): AuthResponse => {
  if (!isJsonObject(data)) {
    throw new Error('Invalid auth response: not an object');
  }

  if (
    typeof data['accessToken'] !== 'string' ||
    data['accessToken'].length === 0
  ) {
    throw new Error('Invalid auth response: missing accessToken');
  }

  const user = parseAuthUser(data['user']);

  return {
    accessToken: data['accessToken'],
    user,
  };
};
