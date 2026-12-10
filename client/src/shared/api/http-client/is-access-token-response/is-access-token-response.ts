import type { JsonValue } from '#shared/types/json-value';

export const isAccessTokenResponse = (
  value: JsonValue,
): value is { readonly accessToken: string } =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  'accessToken' in value &&
  typeof value.accessToken === 'string';
