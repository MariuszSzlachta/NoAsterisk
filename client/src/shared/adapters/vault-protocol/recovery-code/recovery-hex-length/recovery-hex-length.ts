import { BYTE_HEX_LENGTH } from '#shared/adapters/vault-protocol/recovery-code/byte-hex-length';
import { CHECKSUM_BYTES } from '#shared/adapters/vault-protocol/recovery-code/checksum-bytes';
import { VMK_BYTES } from '#shared/adapters/vault-protocol/recovery-code/vmk-bytes';

export const RECOVERY_HEX_LENGTH =
  (VMK_BYTES + CHECKSUM_BYTES) * BYTE_HEX_LENGTH;
