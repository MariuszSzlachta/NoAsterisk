import type { z } from 'zod';

import type { vaultCheckpointQrSchema } from '#features/user-settings/model/vault-checkpoint-qr/vault-checkpoint-qr-schema';

type VaultCheckpointRequestSchema = Extract<
  z.infer<typeof vaultCheckpointQrSchema>,
  { readonly kind: 'vault-checkpoint-request' }
>;
type VaultCheckpointResponseSchema = Extract<
  z.infer<typeof vaultCheckpointQrSchema>,
  { readonly kind: 'vault-checkpoint-response' }
>;

export type VaultCheckpointRequest = VaultCheckpointRequestSchema;
export type VaultCheckpointResponse = VaultCheckpointResponseSchema;
export type VaultCheckpointQr = z.infer<typeof vaultCheckpointQrSchema>;
