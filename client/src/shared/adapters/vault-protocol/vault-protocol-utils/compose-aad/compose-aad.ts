import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { canonicalize } from '#shared/adapters/vault-protocol/vault-protocol-utils/canonicalize';
import { encode } from '#shared/adapters/vault-protocol/vault-protocol-utils/encode';

export const composeAad = (context: object): Uint8Array => {
  const value = Object.fromEntries(Object.entries(context));
  const keys = (() => {
    if ('collection' in value) {
      return vaultProtocolConstants.envelopeHeaderKeys;
    }

    if ('purpose' in value) {
      return vaultProtocolConstants.wrapHeaderKeys;
    }

    return vaultProtocolConstants.snapshotHeaderKeys;
  })();
  return encode(
    canonicalize(
      Object.fromEntries(
        keys.filter((key) => key in value).map((key) => [key, value[key]]),
      ),
    ),
  );
};
