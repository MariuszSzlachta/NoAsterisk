import { hasOnlyKeys } from '#shared/api/vault-protocol/webauthn-credentials/has-only-keys';
import { isAuthenticatorSelection } from '#shared/api/vault-protocol/webauthn-credentials/is-authenticator-selection';
import { isAuthenticatorTransport } from '#shared/api/vault-protocol/webauthn-credentials/is-authenticator-transport';
import { isBoundedText } from '#shared/api/vault-protocol/webauthn-credentials/is-bounded-text';
import type { RegistrationOptionsResponse } from '#shared/api/vault-protocol/webauthn-credentials/types';
import { isJsonArray } from '#shared/lib/is-json-array';
import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonObject, JsonValue } from '#shared/types/json-value';

export const isRegistrationOptions = (
  value: JsonValue | undefined,
): value is JsonObject & RegistrationOptionsResponse => {
  if (
    !isJsonObject(value) ||
    !hasOnlyKeys(value, [
      'challenge',
      'rp',
      'user',
      'pubKeyCredParams',
      'timeout',
      'attestation',
      'authenticatorSelection',
      'excludeCredentials',
    ]) ||
    !isBoundedText(value.challenge, 16_384)
  ) {
    return false;
  }

  if (
    value.authenticatorSelection !== undefined &&
    !isAuthenticatorSelection(value.authenticatorSelection)
  ) {
    return false;
  }

  if (
    !isJsonObject(value.rp) ||
    !hasOnlyKeys(value.rp, ['name', 'id']) ||
    !isBoundedText(value.rp.name, 256) ||
    !isBoundedText(value.rp.id, 253)
  ) {
    return false;
  }

  if (
    !isJsonObject(value.user) ||
    !hasOnlyKeys(value.user, ['id', 'name', 'displayName']) ||
    !isBoundedText(value.user.id, 16_384) ||
    !isBoundedText(value.user.name, 320) ||
    !isBoundedText(value.user.displayName, 256)
  ) {
    return false;
  }

  if (
    !isJsonArray(value.pubKeyCredParams) ||
    value.pubKeyCredParams.length === 0 ||
    value.pubKeyCredParams.length > 32 ||
    !value.pubKeyCredParams.every(
      (item) =>
        isJsonObject(item) &&
        hasOnlyKeys(item, ['alg', 'type']) &&
        typeof item.alg === 'number' &&
        Number.isSafeInteger(item.alg) &&
        item.type === 'public-key',
    )
  ) {
    return false;
  }

  if (
    value.timeout !== undefined &&
    (typeof value.timeout !== 'number' ||
      !Number.isSafeInteger(value.timeout) ||
      value.timeout < 1 ||
      value.timeout > 120_000)
  ) {
    return false;
  }

  if (
    value.attestation !== undefined &&
    value.attestation !== 'none' &&
    value.attestation !== 'direct' &&
    value.attestation !== 'enterprise'
  ) {
    return false;
  }

  if (value.excludeCredentials !== undefined) {
    if (
      !isJsonArray(value.excludeCredentials) ||
      value.excludeCredentials.length > 128 ||
      !value.excludeCredentials.every(
        (item) =>
          isJsonObject(item) &&
          hasOnlyKeys(item, ['id', 'transports']) &&
          isBoundedText(item.id, 16_384) &&
          (item.transports === undefined ||
            (isJsonArray(item.transports) &&
              item.transports.length <= 5 &&
              item.transports.every(
                (transport) =>
                  typeof transport === 'string' &&
                  isAuthenticatorTransport(transport),
              ))),
      )
    ) {
      return false;
    }
  }

  return true;
};
