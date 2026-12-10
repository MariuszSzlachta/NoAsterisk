import type {
  WebauthnAuthenticationOptions,
  WebauthnAuthenticationOptionsInput,
} from '@vault-protocol/domain/ports/webauthn-authentication-options/types';

export interface WebauthnAuthenticationOptionsPort {
  createOptions(
    input: WebauthnAuthenticationOptionsInput,
  ): Promise<WebauthnAuthenticationOptions>;
}
