import { decodeBase64OrThrow } from '#shared/api/vault-protocol/decode-base64';
import { webauthnCredentialCharactersPattern } from '#shared/api/vault-protocol/webauthn-credentials/characters';

export const decodeWebauthnOption = (value: string): ArrayBuffer => {
  if (!webauthnCredentialCharactersPattern.test(value)) {
    throw new Error('Invalid WebAuthn option');
  }

  const normalized = value.replaceAll('-', '+').replaceAll('_', '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const binary = decodeBase64OrThrow(padded, 'Invalid WebAuthn option');
  if (binary.length > 16_384) {
    throw new Error('WebAuthn option is too large');
  }

  return Uint8Array.from(binary, (character) => character.charCodeAt(0)).buffer;
};
