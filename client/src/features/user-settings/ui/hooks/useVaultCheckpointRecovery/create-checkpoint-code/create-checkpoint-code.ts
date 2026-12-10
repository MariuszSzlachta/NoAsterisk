import QRCode from 'qrcode';

import {
  parseVaultCheckpointQr,
  type VaultCheckpointQr,
} from '#features/user-settings/model/vault-checkpoint-qr';
import type { CheckpointCode } from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery/types';

export const createCheckpointCode = async (
  value: VaultCheckpointQr,
): Promise<CheckpointCode> => {
  const text = JSON.stringify(value);
  parseVaultCheckpointQr(text);
  return {
    text,
    imageUrl: await QRCode.toDataURL(text, {
      errorCorrectionLevel: 'M',
      width: 384,
    }),
  };
};
