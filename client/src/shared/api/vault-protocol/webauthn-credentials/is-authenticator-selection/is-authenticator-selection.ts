import { hasOnlyKeys } from '#shared/api/vault-protocol/webauthn-credentials/has-only-keys';
import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonObject, JsonValue } from '#shared/types/json-value';

export const isAuthenticatorSelection = (
  value: JsonValue,
): value is AuthenticatorSelectionCriteria & JsonObject =>
  isJsonObject(value) &&
  hasOnlyKeys(value, [
    'authenticatorAttachment',
    'residentKey',
    'requireResidentKey',
    'userVerification',
  ]) &&
  (value.authenticatorAttachment === undefined ||
    value.authenticatorAttachment === 'platform' ||
    value.authenticatorAttachment === 'cross-platform') &&
  (value.residentKey === undefined ||
    value.residentKey === 'discouraged' ||
    value.residentKey === 'preferred' ||
    value.residentKey === 'required') &&
  (value.requireResidentKey === undefined ||
    typeof value.requireResidentKey === 'boolean') &&
  (value.userVerification === undefined ||
    value.userVerification === 'required' ||
    value.userVerification === 'preferred' ||
    value.userVerification === 'discouraged');
