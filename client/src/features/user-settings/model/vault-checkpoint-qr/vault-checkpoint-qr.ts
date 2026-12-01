import { z } from 'zod';

export const VAULT_CHECKPOINT_LIFETIME_MS = 5 * 60 * 1_000;
export const VAULT_CHECKPOINT_MAX_BYTES = 2_048;

const scope = z.string().min(1).max(128);
const fields = {
  version: z.literal(1),
  accountId: scope,
  workspaceId: scope,
  vaultId: scope,
  keyId: scope,
  destinationDeviceId: scope,
  challenge: z.uuidv4(),
};
const requestSchema = z.strictObject({
  ...fields,
  kind: z.literal('vault-checkpoint-request'),
});
const responseSchema = z.strictObject({
  ...fields,
  kind: z.literal('vault-checkpoint-response'),
  revision: z.int().positive(),
  envelopeHash: z.string().regex(/^[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]=$/u),
});
const schema = z.discriminatedUnion('kind', [requestSchema, responseSchema]);

export type VaultCheckpointRequest = z.infer<typeof requestSchema>;
export type VaultCheckpointResponse = z.infer<typeof responseSchema>;
export type VaultCheckpointQr = z.infer<typeof schema>;

export const parseVaultCheckpointQr = (text: string): VaultCheckpointQr => {
  if (
    text.length > VAULT_CHECKPOINT_MAX_BYTES ||
    new TextEncoder().encode(text).length > VAULT_CHECKPOINT_MAX_BYTES
  )
    throw new Error('Vault checkpoint QR is too large');
  const value: unknown = JSON.parse(text);
  return schema.parse(value);
};

export const isVaultCheckpointResponseFor = (
  response: VaultCheckpointResponse,
  request: VaultCheckpointRequest,
): boolean =>
  response.accountId === request.accountId &&
  response.workspaceId === request.workspaceId &&
  response.vaultId === request.vaultId &&
  response.keyId === request.keyId &&
  response.destinationDeviceId === request.destinationDeviceId &&
  response.challenge === request.challenge;
