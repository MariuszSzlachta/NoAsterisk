import { isJsonArray } from '#shared/lib/is-json-array';
import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonObject, JsonValue } from '#shared/types/json-value';

interface AuthenticationOptions {
  readonly challenge: string;
  readonly rpId?: string;
  readonly timeout?: number;
  readonly userVerification?: UserVerificationRequirement;
  readonly allowCredentials?: ReadonlyArray<{
    readonly id: string;
    readonly type: 'public-key';
    readonly transports?: ReadonlyArray<AuthenticatorTransport>;
  }>;
  readonly vaultContext?: {
    readonly accountId: string;
    readonly workspaceId: string;
    readonly vaultId: string;
    readonly keyId: string;
    readonly deviceId: string;
  };
}

export const isAuthenticationOptions = (
  value: JsonValue | undefined,
): value is JsonObject & AuthenticationOptions => {
  const isBoundId = (candidate: JsonValue | undefined): candidate is string =>
    typeof candidate === 'string' &&
    candidate.length > 0 &&
    candidate.length <= 16_384;
  const isContextId = (candidate: JsonValue | undefined): candidate is string =>
    typeof candidate === 'string' &&
    candidate.length > 0 &&
    candidate.length <= 128;
  const isTransport = (
    candidate: JsonValue | undefined,
  ): candidate is AuthenticatorTransport =>
    candidate === 'ble' ||
    candidate === 'hybrid' ||
    candidate === 'internal' ||
    candidate === 'nfc' ||
    candidate === 'usb';

  return (
    isJsonObject(value) &&
    isBoundId(value.challenge) &&
    (value.rpId === undefined ||
      (typeof value.rpId === 'string' && value.rpId.length <= 253)) &&
    (value.timeout === undefined ||
      (typeof value.timeout === 'number' &&
        Number.isInteger(value.timeout) &&
        value.timeout > 0 &&
        value.timeout <= 120_000)) &&
    (value.userVerification === undefined ||
      value.userVerification === 'required' ||
      value.userVerification === 'preferred' ||
      value.userVerification === 'discouraged') &&
    (value.allowCredentials === undefined ||
      (isJsonArray(value.allowCredentials) &&
        value.allowCredentials.every(
          (credential) =>
            isJsonObject(credential) &&
            isBoundId(credential.id) &&
            credential.type === 'public-key' &&
            (credential.transports === undefined ||
              (isJsonArray(credential.transports) &&
                credential.transports.every(isTransport))),
        ))) &&
    (value.vaultContext === undefined ||
      (isJsonObject(value.vaultContext) &&
        isContextId(value.vaultContext.accountId) &&
        isContextId(value.vaultContext.workspaceId) &&
        isContextId(value.vaultContext.vaultId) &&
        isContextId(value.vaultContext.keyId) &&
        isContextId(value.vaultContext.deviceId)))
  );
};
