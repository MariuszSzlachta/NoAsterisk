import type {
  PasskeyUnlockHandoff,
  PasskeyUnlockHandoffPort,
} from '#shared/adapters/webauthn/passkey-unlock-handoff/types';

export const createPasskeyUnlockHandoff = (): PasskeyUnlockHandoffPort => {
  // This one-shot in-memory boundary bridges login and the subsequent vault bootstrap.
  let pending: PasskeyUnlockHandoff | undefined;

  return Object.freeze({
    set(handoff: PasskeyUnlockHandoff): void {
      pending = handoff;
    },
    consume(
      context: PasskeyUnlockHandoff['context'],
    ): PasskeyUnlockHandoff | undefined {
      const current = pending;
      pending = undefined;
      if (
        current === undefined ||
        current.context.accountId !== context.accountId ||
        current.context.workspaceId !== context.workspaceId ||
        current.context.vaultId !== context.vaultId ||
        current.context.keyId !== context.keyId ||
        current.context.deviceId !== context.deviceId
      ) {
        return undefined;
      }

      return current;
    },
    clear(): void {
      pending = undefined;
    },
  });
};
