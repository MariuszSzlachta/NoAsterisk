import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { canonicalize } from '#shared/adapters/vault-protocol/vault-protocol-utils/canonicalize';
import { encode } from '#shared/adapters/vault-protocol/vault-protocol-utils/encode';

export const createSignaturePayload = (
  header: object,
  ciphertext: string,
): Uint8Array =>
  encode(
    `${vaultProtocolConstants.domainSeparator}|${canonicalize(header)}|${ciphertext}`,
  );
