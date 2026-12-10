import { computeRecoveryBackupChecksum } from '#shared/adapters/vault-protocol/recovery-backup/checksum';
import { recoveryBackupFormat } from '#shared/adapters/vault-protocol/recovery-backup/constants';
import { InvalidRecoveryBackupError } from '#shared/adapters/vault-protocol/recovery-backup/decode/invalid-recovery-backup-error';
import { recoveryBackupPrefixPattern } from '#shared/adapters/vault-protocol/recovery-backup/decode/prefix';
import { recoveryBackupPattern } from '#shared/adapters/vault-protocol/recovery-backup/decode/recovery-backup';
import { recoveryBackupWhitespacePattern } from '#shared/adapters/vault-protocol/recovery-backup/decode/whitespace';
import type { RecoveryBackupMaterial } from '#shared/adapters/vault-protocol/recovery-backup/types';
import { HEX_ENCODING } from '#shared/lib/bytes-to-hex/constants/hex-encoding';

export const decodeRecoveryBackup = async (
  code: string,
): Promise<RecoveryBackupMaterial> => {
  const compactCode = code.replace(recoveryBackupWhitespacePattern, '');
  const normalizedCode = recoveryBackupPrefixPattern.test(compactCode)
    ? `${recoveryBackupFormat.prefix}${compactCode
        .slice(recoveryBackupFormat.prefix.length)
        .toLowerCase()}`
    : compactCode;
  if (
    normalizedCode.length !== recoveryBackupFormat.encodedLength ||
    !recoveryBackupPattern.test(normalizedCode)
  ) {
    throw new InvalidRecoveryBackupError();
  }

  const encoded = normalizedCode.slice(recoveryBackupFormat.prefix.length);
  const bytes = Uint8Array.from(
    {
      length:
        recoveryBackupFormat.payloadBytes + recoveryBackupFormat.checksumBytes,
    },
    (_, index) =>
      Number.parseInt(
        encoded.slice(
          index * HEX_ENCODING.width,
          (index + 1) * HEX_ENCODING.width,
        ),
        HEX_ENCODING.radix,
      ),
  );
  const payload = bytes.slice(0, recoveryBackupFormat.payloadBytes);
  try {
    const expected = await computeRecoveryBackupChecksum(payload);
    try {
      const isValid = expected.every(
        (byte, index) =>
          byte === bytes[recoveryBackupFormat.payloadBytes + index],
      );
      if (!isValid) {
        throw new InvalidRecoveryBackupError();
      }

      return {
        vmk: payload.slice(0, recoveryBackupFormat.secretBytes),
        recoverySeed: payload.slice(recoveryBackupFormat.secretBytes),
      };
    } finally {
      expected.fill(0);
    }
  } finally {
    payload.fill(0);
    bytes.fill(0);
  }
};
