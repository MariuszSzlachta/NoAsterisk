import { z } from 'zod';

import { vaultDeviceSchema } from '#shared/api/vault-protocol/vault-devices-response-schema/vault-device-schema';

export const vaultDevicesResponseSchema = z.array(vaultDeviceSchema);
