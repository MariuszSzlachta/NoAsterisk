import { PASSKEY_CHALLENGE_PATTERN } from '#features/auth/api/passkey-challenge-pattern';

export const decodePasskeyChallenge = (value: string): ArrayBuffer => {
  if (!PASSKEY_CHALLENGE_PATTERN.test(value) || value.length > 16_384) {
    throw new Error('Invalid passkey challenge');
  }

  const padded = value
    .replaceAll('-', '+')
    .replaceAll('_', '/')
    .padEnd(Math.ceil(value.length / 4) * 4, '=');
  const binary = (() => {
    try {
      return atob(padded);
    } catch {
      throw new Error('Invalid passkey challenge');
    }
  })();
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return bytes.buffer;
};
