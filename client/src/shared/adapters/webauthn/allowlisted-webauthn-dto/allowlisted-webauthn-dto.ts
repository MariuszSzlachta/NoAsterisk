import { serializeAssertion } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/serialize-assertion';
import { serializeRegistration } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/serialize-registration';

export const allowlistedWebauthnDto = Object.freeze({
  serializeAssertion,
  serializeRegistration,
});
