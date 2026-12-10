import { base64PaddingPattern } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/base64-padding';
import { MAX_WEBAUTHN_BYTES } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/max-webauthn-bytes';

export const encodeWebauthnBytes = (value: ArrayBuffer): string => {
  const bytes = new Uint8Array(value);
  if (bytes.length > MAX_WEBAUTHN_BYTES) {
    throw new Error('WebAuthn response too large');
  }

  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join(
    '',
  );
  return btoa(binary)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(base64PaddingPattern, '');
};
