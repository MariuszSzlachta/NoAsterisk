import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';

export const assertShare = (share: Uint8Array, name: string): void => {
  if (share.length !== vaultProtocolConstants.maxShareLength) {
    throw new Error(`${name} must contain 32 bytes`);
  }
};
