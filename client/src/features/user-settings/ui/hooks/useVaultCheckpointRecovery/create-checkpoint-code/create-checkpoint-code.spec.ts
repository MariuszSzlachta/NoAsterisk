import type { QRCodeToDataURLOptions } from 'qrcode';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VaultCheckpointRequest } from '#features/user-settings/model/vault-checkpoint-qr';
import { createCheckpointCode } from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery/create-checkpoint-code';

const qrCode = vi.hoisted(() => ({
  toDataURL:
    vi.fn<(text: string, options: QRCodeToDataURLOptions) => Promise<string>>(),
}));

vi.mock('qrcode', () => ({ default: qrCode }));

const request: VaultCheckpointRequest = {
  kind: 'vault-checkpoint-request',
  version: 1,
  accountId: 'account',
  workspaceId: 'workspace',
  vaultId: 'vault',
  keyId: 'key',
  destinationDeviceId: 'destination',
  challenge: '65cb9d62-2ffe-4f4a-af09-83216954cbd0',
};

beforeEach(() => {
  qrCode.toDataURL.mockResolvedValue('data:image/png;base64,test');
});

describe('createCheckpointCode', () => {
  it('encodes a validated checkpoint request as a QR image', async () => {
    const result = await createCheckpointCode(request);

    expect(result).toEqual({
      text: JSON.stringify(request),
      imageUrl: 'data:image/png;base64,test',
    });
    expect(qrCode.toDataURL).toHaveBeenCalledWith(JSON.stringify(request), {
      errorCorrectionLevel: 'M',
      width: 384,
    });
  });
});
