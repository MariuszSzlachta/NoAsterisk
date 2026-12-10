import { generateAuthenticationOptions } from '@simplewebauthn/server';
import type {
  WebauthnAuthenticationOptions,
  WebauthnAuthenticationOptionsInput,
  WebauthnAuthenticationOptionsPort,
} from '@vault-protocol/domain/ports/webauthn-authentication-options.port';

export class WebauthnAuthenticationOptionsAdapter implements WebauthnAuthenticationOptionsPort {
  async createOptions(
    input: WebauthnAuthenticationOptionsInput,
  ): Promise<WebauthnAuthenticationOptions> {
    const options = await generateAuthenticationOptions({
      rpID: input.rpId,
      userVerification: 'required',
      ...(input.challenge === undefined
        ? {}
        : { challenge: Buffer.from(input.challenge, 'base64url') }),
    });
    return {
      challenge: options.challenge,
      ...(options.timeout === undefined ? {} : { timeout: options.timeout }),
      ...(options.rpId === undefined ? {} : { rpId: options.rpId }),
      ...(options.allowCredentials === undefined
        ? {}
        : {
            allowCredentials: options.allowCredentials.map(
              (
                credential,
              ): NonNullable<
                WebauthnAuthenticationOptions['allowCredentials']
              >[number] => ({
                id: credential.id,
                type: 'public-key',
                ...(credential.transports === undefined
                  ? {}
                  : { transports: credential.transports }),
              }),
            ),
          }),
      ...(options.userVerification === undefined
        ? {}
        : { userVerification: options.userVerification }),
    };
  }
}
