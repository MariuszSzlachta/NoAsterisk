import type { PasskeyPrfContext } from '#shared/adapters/webauthn/passkey-prf-salt';

export interface PasskeyUnlockHandoff {
  readonly context: PasskeyPrfContext & { readonly keyId: string };
  readonly credentialId: string;
  readonly prfKey: CryptoKey | undefined;
}

export interface PasskeyUnlockHandoffPort {
  readonly set: (handoff: PasskeyUnlockHandoff) => void;
  readonly consume: (
    context: PasskeyUnlockHandoff['context'],
  ) => PasskeyUnlockHandoff | undefined;
  readonly clear: () => void;
}
