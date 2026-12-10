import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import type { PasskeyPrfContext } from '#shared/adapters/webauthn/passkey-prf-salt/types';

export const createPasskeyPrfSalt = async (
  context: PasskeyPrfContext,
): Promise<Uint8Array<ArrayBuffer>> =>
  new Uint8Array(
    await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(
        vaultProtocol.canonicalize({
          domain: 'budgetflow/passkey-prf-salt/v1',
          ...context,
        }),
      ),
    ),
  );
