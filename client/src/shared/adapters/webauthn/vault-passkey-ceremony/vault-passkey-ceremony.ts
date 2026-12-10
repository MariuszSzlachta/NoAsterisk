import { runVaultPasskeyCeremony } from '#shared/adapters/webauthn/vault-passkey-ceremony/run-vault-passkey-ceremony';

export const vaultPasskeyCeremony = Object.freeze({
  run: runVaultPasskeyCeremony,
});
