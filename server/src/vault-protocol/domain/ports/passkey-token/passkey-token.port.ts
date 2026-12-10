import type { PasskeyTokenPayload } from '@vault-protocol/domain/ports/passkey-token/types';

export interface PasskeyTokenPort {
  sign(payload: PasskeyTokenPayload): string;
  signRefresh(payload: PasskeyTokenPayload): string;
}
