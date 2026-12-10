import { decodeBase64OrThrow } from '#shared/api/vault-protocol/decode-base64';
import { webauthnChallengeCharactersPattern } from '#shared/api/vault-protocol/webauthn-challenge/characters';
import { webauthnChallengeHyphenPattern } from '#shared/api/vault-protocol/webauthn-challenge/hyphen';
import { webauthnChallengeUnderscorePattern } from '#shared/api/vault-protocol/webauthn-challenge/underscore';

export const decodeChallenge = (value: string): Uint8Array<ArrayBuffer> => {
  if (!webauthnChallengeCharactersPattern.test(value)) {
    throw new Error('Invalid WebAuthn challenge');
  }

  const normalized = value
    .replace(webauthnChallengeHyphenPattern, '+')
    .replace(webauthnChallengeUnderscorePattern, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const decoded = decodeBase64OrThrow(padded, 'Invalid WebAuthn challenge');
  const bytes = Uint8Array.from(decoded, (character) =>
    character.charCodeAt(0),
  );
  if (bytes.length !== 32) {
    throw new Error('Invalid WebAuthn challenge');
  }

  return bytes;
};
